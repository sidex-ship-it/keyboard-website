import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {families,product} from '../dist/catalog.js';
import {keyboard} from '../dist/product-3d.js';
import {createMouse} from '../dist/signature-mouse-model.js';
// Geometry-only tests: canvas drawing is intentionally inert; GPU/browser rendering is not exercised.
const context=new Proxy({}, {get(target,key){return key in target?target[key]:()=>{};},set(target,key,value){target[key]=value;return true;}});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>context})};
for(const f of families)for(const c of f.colors){const p=product(f.id,c.id),object=f.kind==='mouse'?createMouse(c.id):keyboard(p,true);object.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(object);assert.ok(!box.isEmpty());assert.ok([...box.min.toArray(),...box.max.toArray()].every(Number.isFinite));let meshes=0;object.traverse(o=>{if(!o.isMesh)return;meshes++;assert.ok([...o.geometry.attributes.position.array].every(Number.isFinite));if(o.geometry.attributes.normal)assert.ok([...o.geometry.attributes.normal.array].every(Number.isFinite));for(const m of Array.isArray(o.material)?o.material:[o.material])assert.ok(m);});assert.ok(meshes>60);if(f.kind==='keyboard')assert.equal(object.userData.keyCount,f.id==='signature'?81:68);}
console.log('PASS: all 10 actual model geometries build with finite vertices, normals, bounds and expected keyboard key counts. GPU rendering is not tested.');
