import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {ProductViewer} from '../dist/product-3d.js';

// Sample a full turn at desktop and mobile aspect ratios, including top and side views.
for (const size of [[15.3,1.7,6], [15.3,1.7,5.1], [6.6,4,12.5]]) {
  const box = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(), new THREE.Vector3(...size));
  const corners = [];
  for (const x of [box.min.x,box.max.x])
    for (const y of [box.min.y,box.max.y])
      for (const z of [box.min.z,box.max.z]) corners.push(new THREE.Vector3(x,y,z));
  for (const aspect of [0.85,1,1.4,2]) {
    const camera = new THREE.PerspectiveCamera(35,aspect,.05,180);
    for (const phi of [.002,.6,1.3,1.48]) {
      for (let i=0;i<36;i++) {
        camera.position.setFromSphericalCoords(Math.hypot(...size)*2,phi,i*Math.PI/18);
        camera.lookAt(0,0,0);
        ProductViewer.prototype.fit.call({camera,corners});
        const projected = corners.map(c=>c.clone().project(camera));
        assert.ok(projected.every(p=>Math.abs(p.z)<1));
        const extent = Math.max(...projected.flatMap(p=>[Math.abs(p.x),Math.abs(p.y)]));
        assert.ok(extent>.85 && extent<.95,'Object must be large and fully within the frame');
      }
    }
  }
}
console.log('PASS: all product bounds fit through a full turn at four aspect ratios and elevations.');
