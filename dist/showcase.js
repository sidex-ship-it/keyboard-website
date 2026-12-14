import { product, href, photo } from './catalog.js';
import { changePhoto } from './motion.js';

const slides = [
  {
    id: 'signature',
    title: 'Signature',
    subtitle: 'Series',
    type: 'Keyboard + Mouse',
    color: 'forest-gold',
    text: 'A bilingual keyboard and matching mouse, paired in three signature colorways.',
  },
  {
    id: 'orbit',
    title: 'Orbit',
    subtitle: 'Keyboard',
    type: 'Compact keyboard',
    color: 'midnight',
    text: 'Moon phases and constellations trace a compact layout of 68 bilingual keys.',
  },
  {
    id: 'mouse',
    title: 'Signature',
    subtitle: 'Mouse',
    type: 'Mouse',
    color: 'black-cherry',
    text: 'A sculpted shell with fine pinstripes and two side buttons, matched to your keyboard.',
  },
];
const arrow =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const cube =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/></svg>';

export function showcase(hero) {
  let index = 0;
  const choices = slides.map((s) => s.color);
  hero.innerHTML = `<div class="feature"></div>
 <div class="slide-controls">
 <button data-step="-1" aria-label="Previous product">${arrow}</button>
 <span aria-live="polite" class="slide-index"></span><span class="meter"></span>03
 <button data-step="1" aria-label="Next product">${arrow}</button></div>`;
  const feature = hero.querySelector('.feature');
  function setColor(color, initial = false) {
    const slide = slides[index],
      p = product(slide.id, color);
    choices[index] = color;
    const update = (selector, item, view) => {
      const link = feature.querySelector(selector);
      link.href = href(item);
      link.setAttribute(
        'aria-label',
        'Explore ' + item.name + ', ' + item.color.name,
      );
      const markup = photo(item, view, 'feature-' + item.id);
      if (initial) link.innerHTML = markup;
      else changePhoto(link, markup);
    };
    update('.feature-object', p, p.id === 'mouse' ? 'angle' : 'top');
    if (p.id === 'signature')
      update('.feature-pair', product('mouse', color), 'top');
    feature.querySelector('.explore').href = href(p);
    feature.querySelector('.view-model').href = href(p) + '#3d';
    feature.querySelector('.finish-name').textContent = p.color.name;
    feature
      .querySelectorAll('[data-hero-color]')
      .forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.heroColor === color)),
      );
    hero.style.setProperty('--tint', p.color.shell);
  }
  function render() {
    const slide = slides[index],
      p = product(slide.id, choices[index]);
    hero.dataset.feature = p.id;
    hero.querySelector('.slide-index').textContent = '0' + (index + 1);
    hero.style.setProperty('--step', index);
    feature.innerHTML = `
    <div class="feature-copy">
      <span class="eyebrow">${slide.type}</span>
      <h1 aria-live="polite">${slide.title} <em>${slide.subtitle}</em></h1>
      <p>${slide.text}</p>
      <div class="feature-actions">
       <a class="button primary explore">Explore ${p.id === 'mouse' ? 'Mouse' : p.short} ${arrow}</a>
       <a class="view-model">${cube} View in 3D</a>
      </div>
    </div>
    <div class="feature-scene"><div class="feature-rig">
      <a class="feature-object"></a>
      ${p.id === 'signature' ? '<a class="feature-pair"></a>' : ''}
    </div></div>
    <div class="finishes" role="group" aria-label="Featured colorway">
    ${[...p.colors]
      .reverse()
      .map(
        (c) =>
          `<button data-hero-color="${c.id}" aria-label="Preview ${c.name}" style="--shell:${c.shell};--trim:${c.trim}"></button>`,
      )
      .join('')}
    <span class="finish-name"></span></div>`;
    setColor(choices[index], true);
  }
  hero.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.step) {
      index =
        (index + Number(button.dataset.step) + slides.length) % slides.length;
      render();
    } else if (button.dataset.heroColor) setColor(button.dataset.heroColor);
  });
  render();
}
