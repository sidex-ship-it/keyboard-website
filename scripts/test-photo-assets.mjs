import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {photoAssets} from '../dist/photo-assets.js';
import {photos} from '../dist/photo-data.js';
import {families,product,photo,photoAsset} from '../dist/catalog.js';
let views=0,files=0;
for(const family of families)for(const color of family.colors){
 const p=product(family.id,color.id);
 for(const view of family.views){
  const ref=photos[color.file][view],assets=photoAssets[color.file][view];
  assert.deepEqual(assets.map(a=>a.edge),[1920,3840]);views++;
  if(family.id==='orbit'){assert.ok(ref.size[0]>=1920,'Orbit must use a detailed source, not a crop from the old small sheet');assert.ok(ref.file.startsWith('/pictures/enhanced/'));assert.ok(assets.every(a=>a.file.includes('enhanced-v1')),'Version the replacement URLs to avoid stale blurry images');}
  for(const a of assets){
   const b=await readFile(new URL('../dist'+a.file,import.meta.url));
   assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
   assert.equal(b.toString('ascii',12,16),'VP8X','Transparent WebP required');
   assert.ok(b[20]&16,'Preserve the product cutout alpha channel');
   assert.equal(b.readUIntLE(24,3)+1,a.width);assert.equal(b.readUIntLE(27,3)+1,a.height);
   assert.equal(Math.max(a.width,a.height),a.edge);assert.equal(b.length,a.bytes);
   assert.ok(Math.abs(a.width-ref.rect[2]*a.edge/Math.max(...ref.rect.slice(2)))<=.51);
   assert.ok(Math.abs(a.height-ref.rect[3]*a.edge/Math.max(...ref.rect.slice(2)))<=.51);
   const svg=photo(p,view,'test',a.edge);
   assert.ok(svg.includes(a.file));assert.ok(svg.includes(`x="${ref.rect[0]}" y="${ref.rect[1]}"`));
   assert.ok(!svg.includes('.jpg'),'Never load the low-resolution sheet in a product preview');files++;
  }
  assert.equal(photoAsset(p,view,Infinity).edge,3840);
 }
}
const p=product('mouse','forest-gold');
globalThis.window={innerWidth:390,devicePixelRatio:3};assert.equal(photoAsset(p,'front').edge,1920);
window.innerWidth=1920;window.devicePixelRatio=2;assert.equal(photoAsset(p,'front').edge,3840);
delete globalThis.window;
assert.equal(views,25);assert.equal(files,50);
const app=await readFile(new URL('../dist/app.js',import.meta.url),'utf8');
assert.ok(app.includes('Download 4K photo'));assert.ok(app.includes('photoAsset(selection,studio.view,3840)'));
console.log(`PASS: ${views} product views, ${files} transparent WebPs with verified dimensions, undistorted framing, mobile selection and 4K downloads.`);
