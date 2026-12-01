import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {families,product,layout,keyColors} from '../dist/catalog.js';
import {photos} from '../dist/photo-data.js';
import {topGeometry} from '../dist/keycap-geometry.js';
assert.deepEqual(families.map(f=>f.id),['signature','orbit','mouse']);assert.equal(families.reduce((n,f)=>n+f.colors.length,0),10);
for(const [id,count] of [['signature',81],['orbit',68]]){const keys=layout(id);assert.equal(keys.length,count);for(const k of keys){assert.ok(k.x>=20&&k.x+k.w<=885&&k.y>=20&&k.w>25);for(const other of keys){if(k===other||k.row!==other.row)continue;assert.ok(k.x+k.w<=other.x+.01||other.x+other.w<=k.x+.01,'Overlapping keys');}const colors=keyColors(product(id),k);assert.match(colors.bg,/^#[a-f0-9]{6}$/i);}assert.ok(keys.some(k=>k.label==='Q Й'));assert.ok(keys.some(k=>k.label==='SPACE'));}
for(const f of families)for(const color of f.colors){const views=photos[color.file];for(const v of f.views){assert.ok(views[v]);const p=views[v];await access(new URL('../dist'+p.file,import.meta.url));assert.ok(p.rect[0]>=0&&p.rect[1]>=0&&p.rect[0]+p.rect[2]<=p.size[0]&&p.rect[1]+p.rect[3]<=p.size[1]);}}
for(const c of families.find(f=>f.id==='mouse').colors){const b=await readFile(new URL('../dist/models/signature-mouse-'+c.id+'.glb',import.meta.url));assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);const len=b.readUInt32LE(12);const gltf=JSON.parse(b.subarray(20,20+len).toString());assert.ok(gltf.meshes.length>50);for(const a of gltf.accessors)assert.ok(a.count>0);}
const cap=topGeometry(.8,.7,3,16);assert.ok([...cap.attributes.normal.array].every(Number.isFinite));cap.dispose();console.log('PASS: 10 current variants, valid 81/68-key layouts, original-photo bounds, sculpted geometry and 3 current GLB downloads.');
