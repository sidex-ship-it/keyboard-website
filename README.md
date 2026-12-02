# montset — the new collection

A responsive, buildless catalog for the supplied December 2026 references. The previous product collection and its imagery, model files, selectors and scripts have been replaced.

The current catalog contains:

- **Signature Keyboard:** 81 English/Russian keys and a rotary dial, in Black / Cherry, Navy / Silver and Forest / Gold.
- **Signature Mouse:** three matching colorways with six original reference views each, interactive 3D and downloadable GLB models.
- **Orbit Keyboard:** 68 English/Russian keys with celestial artwork, in Midnight, Wine, Graphite and Sand.

The montset brand, wordmark and Vercel configuration are preserved. No new prices or unverified production specifications are introduced. Previous browser-local saved builds are left untouched; the replacement catalog uses a separate storage key so retired products do not reappear.

## Run and publish

Run `python3 -m http.server 3000 --directory dist` from the repository root. No install or build step is needed. Vercel serves `dist`; pushes to the production `main` branch trigger deployment.

## Source

- `dist/catalog.js`: the only current product definitions, colorways, 81/68-key layouts and shared key artwork.
- `dist/photo-data.js`: viewports and silhouette clipping paths for the seven unmodified supplied JPEGs in `dist/pictures/`. Each preview shows one product, with no synthetic recoloring.
- `dist/app.js`: collection, model/color selection, matching products, local saved builds, share links, sound previews and self-contained SVG build cards.
- `dist/studio.js`: photo/3D switching, cancellable renderer loading and the layered fallback for devices without WebGL. It imports the shared catalog directly.
- `dist/product-3d.js`: continuous sculpted keycaps, coordinated trim and dial, celestial textures, demand-driven rendering and graphics cleanup.
- `dist/signature-mouse-model.js`: the current mouse shell, split buttons, pinstriping, scroll wheel, side buttons and USB-C opening.
- `scripts/export-mice.mjs`: regenerates the three current mouse GLBs in metre units. Model dimensions are visual approximations, not manufacturing CAD.

The homepage, collection, keyboard configurator and mouse page share the same catalog and renderer. Retired palette and mouse URLs redirect to the replacement collection. Product photos are the default, with a single interactive 3D view available on request. The drawing buffer has a 2K longest edge, within device GPU limits. Graphics resources are released on return to photos or when the page is hidden.

## Validation

Run `node scripts/test-catalog.mjs` and `node scripts/test-geometry.mjs`. These check all ten variants, 81/68-key layouts, photo bounds and source assets, three GLB structures, and finite vertices/normals/bounds for every actual model. Syntax, import paths and static page links were also checked. The supplied photo viewports were rendered and visually inspected. Interactive browser/GPU verification was unavailable in the selected managed environment; geometry tests do not claim to verify device rendering.

## Mouse photo outline correction

Mouse photos use complete, color-independent silhouettes reviewed across all three finishes. The earlier per-color brightness extraction removed bright button surfaces, thumb buttons, wheel edges and rear trim from Navy / Silver and Forest / Gold views. All six angles now share the complete source silhouette and framing; original JPEGs are unchanged. Run `node scripts/test-mouse-photos.mjs` to verify the restored details across all 18 views. Before/after SVG renders reproduced the reported front and side defects and verified their correction.

## Custom designs and switch guides

`custom-designs.html` offers a local concept studio: choose a collection reference, monogram/celestial/linework direction, personal mark, legend preference and switch feel; view a concept sketch; save a local draft; copy or download a plain-text brief. It does not submit enquiries or create orders. Keyboard references and mouse artwork stay separate from the unchanged product photos and 3D models.

`switches.html` explains linear, tactile and clicky feel with interactive profiles, illustrative force curves, a simulated sound preview and terminology. It makes no claims about fitted switch models, measured forces or hot-swap compatibility. A selected feel carries into the custom brief.

The homepage, navigation and product pages link to the new guides. Privacy and FAQ copy describe local drafts and unconfirmed production options. Drafts use the separate `montset-custom-brief-v1` local-storage key. Run `node scripts/test-guides.mjs` for brief validation, round-trip data, escaped preview text, guide content and entry-page checks. All nine model/pattern concept illustrations were rendered and inspected separately from browser testing.
