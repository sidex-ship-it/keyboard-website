import { changePhoto } from './motion.js';
import { photo, layout, keyColors } from './catalog.js';
let rendererModule;
export class Studio {
  constructor(host, p) {
    this.host = host;
    this.p = p;
    this.mode = 'photo';
    this.view = p.views[0];
    this.token = 0;
    host.innerHTML =
      '<div class="view-tabs" role="group" aria-label="Product view"><button type="button" data-mode="photo" aria-pressed="true">Product photo</button><button type="button" data-mode="3d" aria-pressed="false">3D view</button></div><div class="photo-stage"></div><div class="render-host"></div><div class="studio-tools" hidden><span>Drag or use arrow keys to rotate</span><div><button type="button" data-pose="top">Top</button><button type="button" data-pose="profile">Side</button><button type="button" data-pose="spin" aria-label="Rotate 360 degrees">360°</button><button type="button" data-pose="angle">Reset angle</button></div></div><div class="photo-angles" role="group" aria-label="Photo angle"></div><p class="studio-status" role="status"></p>';
    this.image = host.querySelector('.photo-stage');
    this.renderHost = host.querySelector('.render-host');
    this.tools = host.querySelector('.studio-tools');
    this.button = host.querySelector('[data-mode="3d"]');
    this.listener = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.mode === 'photo') this.showPhoto();
      if (b.dataset.mode === '3d') this.open();
      if (b.dataset.angle) {
        this.view = b.dataset.angle;
        this.showPhoto();
        this.renderPhoto();
      }
      if (b.dataset.pose) this.viewer?.reset(b.dataset.pose);
    };
    host.addEventListener('click', this.listener);
    this.renderHost.addEventListener('viewer-unavailable', () =>
      this.fallback(),
    );
    this.hidden = () => {
      if (!document.hidden) this.viewer?.renderNow();
    };
    document.addEventListener('visibilitychange', this.hidden);
    this.renderPhoto();
  }
  renderPhoto() {
    const markup = photo(this.p, this.view, 'studio-reference');
    if (this.image.firstElementChild) changePhoto(this.image, markup);
    else this.image.innerHTML = markup;
    this.host.querySelector('.photo-angles').innerHTML =
      this.p.views.length > 1
        ? this.p.views
            .map(
              (v) =>
                `<button type="button" data-angle="${v}" aria-pressed="${v === this.view}">${v[0].toUpperCase() + v.slice(1)}</button>`,
            )
            .join('')
        : '';
  }
  setProduct(p) {
    const different = p.id !== this.p.id;
    this.p = p;
    if (different) this.view = p.views[0];
    this.renderPhoto();
    if (this.viewer) {
      try {
        this.viewer.setProduct(p);
      } catch {
        this.fallback();
      }
    }
  }
  disposeViewer() {
    this.viewer?.dispose();
    this.viewer = null;
    this.renderHost.replaceChildren();
  }
  select(mode) {
    const url = new URL(location.href);
    if (mode === '3d') url.hash = '3d';
    else if (url.hash === '#3d') url.hash = '';
    if (url.href !== location.href) history.replaceState(null, '', url);
    this.mode = mode;
    this.image.hidden = mode !== 'photo';
    this.renderHost.hidden = mode !== '3d';
    this.tools.hidden = mode !== '3d';
    this.host.querySelector('.photo-angles').hidden = mode !== 'photo';
    for (const button of this.tools.querySelectorAll(
      '[data-pose="profile"],[data-pose="spin"]',
    ))
      button.hidden = this.viewer instanceof LayeredViewer;
    this.host.querySelector('.studio-status').textContent =
      this.viewer instanceof LayeredViewer
        ? 'Simplified preview. WebGL is unavailable.'
        : '';
    this.host
      .querySelectorAll('[data-mode]')
      .forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.mode === mode)),
      );
  }
  finish() {
    this.button.textContent = '3D view';
    this.button.removeAttribute('aria-busy');
  }
  showPhoto() {
    this.token++;
    this.disposeViewer();
    this.select('photo');
    this.finish();
  }
  async open() {
    if (this.mode === '3d' || this.button.hasAttribute('aria-busy')) return;
    const token = ++this.token;
    this.button.textContent = 'Loading 3D…';
    this.button.setAttribute('aria-busy', 'true');
    let timer;
    try {
      rendererModule ??= import('./product-3d.js?v=studio-2');
      const module = await Promise.race([
        rendererModule,
        new Promise((_, reject) => {
          timer = setTimeout(
            () => reject(Error('Renderer download timeout')),
            8000,
          );
        }),
      ]);
      if (token !== this.token) return;
      this.disposeViewer();
      this.viewer = new module.ProductViewer(this.renderHost, this.p);
      this.select('3d');
      this.viewer.resize();
      this.viewer.renderNow();
    } catch {
      if (token === this.token) this.fallback();
    } finally {
      clearTimeout(timer);
      if (token === this.token) this.finish();
    }
  }
  fallback() {
    this.token++;
    this.disposeViewer();
    try {
      this.viewer = new LayeredViewer(this.renderHost, this.p);
      this.select('3d');
      this.viewer.renderNow();
    } catch {
      this.disposeViewer();
      this.select('photo');
      this.host.querySelector('.studio-status').textContent =
        'The 3D view could not open. Your product photo is still available.';
    }
    this.finish();
  }
  dispose() {
    this.token++;
    this.disposeViewer();
    document.removeEventListener('visibilitychange', this.hidden);
    this.host.removeEventListener('click', this.listener);
  }
}
class LayeredViewer {
  constructor(host, p) {
    this.host = host;
    this.stage = document.createElement('div');
    this.stage.className = 'viewer-stage layered-stage';
    this.stage.tabIndex = 0;
    this.stage.setAttribute('role', 'img');
    this.stage.setAttribute(
      'aria-label',
      'Rotatable ' + p.name + '. Drag or use arrow keys to rotate.',
    );
    this.object = document.createElement('div');
    this.stage.append(this.object);
    host.append(this.stage);
    this.rx = 28;
    this.ry = 0;
    this.pointer = null;
    this.stage.addEventListener('pointerdown', (e) => {
      this.pointer = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        rx: this.rx,
        ry: this.ry,
      };
      this.stage.setPointerCapture(e.pointerId);
    });
    this.stage.addEventListener('pointermove', (e) => {
      if (!this.pointer || this.pointer.id !== e.pointerId) return;
      this.ry = Math.max(
        -40,
        Math.min(40, this.pointer.ry + (e.clientX - this.pointer.x) * 0.3),
      );
      this.rx = Math.max(
        5,
        Math.min(65, this.pointer.rx - (e.clientY - this.pointer.y) * 0.3),
      );
      this.renderNow();
    });
    for (const name of ['pointerup', 'pointercancel'])
      this.stage.addEventListener(name, () => {
        this.pointer = null;
      });
    this.stage.addEventListener('keydown', (e) => {
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      this.ry += e.key === 'ArrowLeft' ? -5 : e.key === 'ArrowRight' ? 5 : 0;
      this.rx += e.key === 'ArrowUp' ? -5 : e.key === 'ArrowDown' ? 5 : 0;
      this.rx = Math.max(5, Math.min(65, this.rx));
      this.renderNow();
    });
    this.observer = new ResizeObserver(() => this.renderNow());
    this.observer.observe(this.stage);
    try {
      this.setProduct(p);
    } catch (e) {
      this.dispose();
      throw e;
    }
  }
  setProduct(p) {
    this.product = p;
    this.stage.setAttribute(
      'aria-label',
      'Rotatable ' +
        p.name +
        ', ' +
        p.color.name +
        '. Drag or use arrow keys to rotate.',
    );
    this.object.className =
      p.kind === 'mouse' ? 'layered-mouse' : 'layered-board';
    this.object.style.setProperty('--case', p.color.shell);
    this.object.style.setProperty('--trim', p.color.trim);
    const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
    if (p.kind === 'mouse') {
      this.object.innerHTML =
        '<div class="mouse-palm">m</div><div class="mouse-button left"></div><div class="mouse-button right"></div><div class="mouse-wheel"></div><div class="mouse-side first"></div><div class="mouse-side second"></div>';
      this.width = 260;
      this.height = 410;
      this.object.style.height = '410px';
    } else {
      this.width = 900;
      this.height = p.id === 'orbit' ? 324 : 378;
      this.object.style.height = this.height + 'px';
      this.object.innerHTML =
        layout(p.id)
          .map((k) => {
            const c = keyColors(p, k),
              [en, ru] =
                k.label === 'Caps Lock' ? ['Caps Lock'] : k.label.split(' ');
            const art =
              p.id === 'orbit' &&
              ['SPACE', 'Shift', 'Enter', 'Tab', 'Esc', 'Backspace'].includes(
                k.label,
              )
                ? '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="50" cy="23" rx="42" ry="10"/><ellipse cx="50" cy="23" rx="25" ry="6"/><circle cx="50" cy="23" r="3"/></svg>'
                : '';
            return `<div class="layered-key" style="left:${k.x}px;top:${k.y}px;width:${k.w}px;height:${k.h}px;--cap:${c.bg};--ink:${c.ink}">${en === 'SPACE' ? '' : `<span style="font-size:${en.length > 4 ? 9 : 13}px">${esc(en)}</span>${ru ? `<b>${esc(ru)}</b>` : ''}`}${art}</div>`;
          })
          .join('') +
        (p.id === 'signature' ? '<div class="layered-dial"></div>' : '');
    }
    this.renderNow();
  }
  reset(view) {
    this.rx = view === 'top' ? 0 : 28;
    this.ry = 0;
    this.renderNow();
  }
  renderNow() {
    if (this.disposed) return;
    const scale = Math.min(
      (this.stage.clientWidth - 24) / this.width,
      (this.stage.clientHeight - 45) / this.height,
    );
    this.object.style.transform = `translate(-50%,-50%) scale(${Math.max(0.1, scale)}) rotateX(${this.rx}deg) rotateY(${this.ry}deg) rotateZ(-2deg)`;
    this.ready = true;
  }
  dispose() {
    this.disposed = true;
    this.observer?.disconnect();
    this.stage?.remove();
  }
}
