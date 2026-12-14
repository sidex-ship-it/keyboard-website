# montset — visual collection

A buildless, product-first catalog for Signature Keyboard, Orbit Keyboard and Signature Mouse. The ten reference colorways, original product photography, 2K interactive models, mouse silhouette repairs, saved selections and downloads are preserved.

## Visual direction

Locally hosted interface fonts, a light studio palette with a deep-green Orbit feature, larger product imagery and concise copy. The homepage pairs locally hosted Newsreader display type with a three-slide showcase. It remembers a finish per slide and links directly to the chosen color in the 3D viewer with #3d. Scroll reveals, card hover motion, photo transitions, a scroll-progress line and mobile-menu motion use CSS and native browser APIs. Product floating pauses outside the viewport; reduced-motion preferences disable movement and leave all content visible.

The catalog offers model and colorway views, keyboard/mouse filters, model/color search, palette previews and quick saves. Search and filters preserve the input focus and update only the product grid. Search terms are escaped. Preview requests ignore stale image loads so rapidly changing colors cannot show an earlier selection. Saved selections retain the `montset-studio-v3` storage key.

The former information pages redirect to the catalog. Their content, form, audio controls, scripts and navigation entries have been removed. The public site does not offer a design-request service or switch-selection advice.

## Run and publish

Run `python3 -m http.server 3000 --directory dist`. No dependency install or build is needed. Vercel serves `dist` from the production `main` branch.

## Source

- `dist/showcase.js`: featured products, matching previews and 3D deep links.
- `dist/app.js`: pages, product selection, catalog state, palette interactions, favorites and downloads.
- `dist/catalog-view.js`: pure catalog queries and product-card rendering.
- `dist/motion.js`: reveal observers, viewport-aware motion, photo preloading and cancellation.
- `dist/catalog.js` and `dist/photo-data.js`: reference products, artwork, 81/68-key layouts and complete mouse silhouettes.
- `dist/studio.js`: photo/3D switching and the layered fallback.
- `dist/product-3d.js`, `dist/keycap-geometry.js`, `dist/signature-mouse-model.js`: sculpted keycaps, beveled rotary dial, shell details, studio reflections and a demand-driven renderer. The camera fits projected model bounds, preserves the angle across color changes and offers top, side, reset and one-turn controls. Reduced motion skips transitions and hides the spin control.
- `dist/fonts/`: Latin/Cyrillic subsets of Noto Sans Display, renamed Montset Interface, and Newsreader Latin regular and italic under the included SIL Open Font License notices.
- `scripts/export-mice.mjs`: regenerate the three current mouse GLBs.

Original JPEG references are unchanged. Every one of the 25 product views also has a transparent WebP at 1920 and 3840 pixels on its longest edge, shared by product pages, hero imagery, catalog cards and saved selections. Product framing and reviewed mouse outlines are preserved. Compact screens receive the smaller derivative; high-density large screens receive 4K. Product pages offer a full-resolution photo download and embed the 4K master in exported cards.

Signature and mouse images use source-faithful Lanczos upscales with restrained sharpening. Orbit now uses reviewed AI-enhanced source artwork with clearer bilingual legends and celestial linework; the supplied low-resolution sheet remains in the repository. These enhanced illustrations are not native 4K photographs. Lossless enhanced masters are checked in under `dist/pictures/enhanced/`; responsive derivatives use versioned URLs so earlier blurred files are not reused. To regenerate, make `sharp` available and run `node scripts/build-photo-assets.mjs` (or set `MONTSET_SHARP_MODULE` to its installed module path). Use `MONTSET_PHOTO_FAMILY=orbit` to regenerate just Orbit. The checked-in assets require no runtime image processing or build. Retired product URLs redirect to the current catalog. No prices, stock, shipping or manufacturing specifications are invented.

## Checks

- `node scripts/test-photo-assets.mjs`: all 50 WebP dimensions, alpha, framing, responsive selection and full-resolution downloads.
- `node scripts/test-visual-catalog.mjs`: catalog views, filters, search, preview state, saved-card identity, escaped input and removed-page behavior.
- `node scripts/test-motion.mjs`: reduced-motion visibility, latest-photo selection, animation cancellation and detached targets.
- `node scripts/test-mouse-photos.mjs`: full mouse details in all 18 reference views.
- `node scripts/test-catalog.mjs`: reference assets, layout bounds and GLB structure.
- `node scripts/test-geometry.mjs`: finite model vertices, normals and bounds.
- `node scripts/test-framing.mjs`: camera framing across four aspect ratios, elevations and a complete rotation.

For browser verification try the featured color controls and View in 3D, switch between products, drag the model, use arrow keys and check the angle controls. Try reduced motion and a browser without WebGL to verify the simplified preview.
