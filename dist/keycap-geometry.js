import * as THREE from './vendor/three.module.js';
function keyProfile(row=3){return {rise:[.08,.045,.015,0,.025,.05][row],tilt:[-.085,-.055,-.025,.012,.04,.065][row]};}
function topGeometry(w,d,row=3,n=24){const profile=keyProfile(row),pos=[],uv=[],indices=[],radius=.10,tw=w-.10,td=d-.08;
for(let j=0;j<=n;j++){const z=(j/n-.5)*td,edge=Math.max(0,Math.abs(z)-(td/2-radius)),limit=tw/2-radius+Math.sqrt(Math.max(0,radius*radius-edge*edge));for(let i=0;i<=n;i++){const x=(i/n-.5)*2*limit,dish=.045*(1-(x/(tw/2))**2)*(1-(z/(td/2))**2);pos.push(x,.22+profile.rise+z*Math.tan(profile.tilt)-dish,z);uv.push(x/tw+.5,1-j/n);}}
for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;indices.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);}const topCount=indices.length;
const edge=[];for(let i=0;i<=n;i++)edge.push(i);for(let j=1;j<=n;j++)edge.push(j*(n+1)+n);for(let i=n-1;i>=0;i--)edge.push(n*(n+1)+i);for(let j=n-1;j>0;j--)edge.push(j*(n+1));let prev=edge;
for(const [expand,y] of [[.008,.212],[.022,.193],[.046,.10],[.073,-.045],[.082,-.115],[.078,-.16],[.066,-.19]]){const ring=[];edge.forEach(k=>{const x=pos[k*3],z=pos[k*3+2];ring.push(pos.length/3);const influence=Math.max(0,Math.min(1,(y+.10)/.29));pos.push(x*(1+expand/tw),y+influence*(profile.rise+z*Math.tan(profile.tilt)),z*(1+expand/td));uv.push(uv[k*2],uv[k*2+1]);});prev.forEach((k,i)=>{const j=(i+1)%edge.length;indices.push(k,prev[j],ring[i],prev[j],ring[j],ring[i]);});prev=ring;}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.addGroup(0,topCount,1);g.addGroup(topCount,indices.length-topCount,0);g.computeVertexNormals();return g;}

export {topGeometry};
