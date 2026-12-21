const T=THREE,C=CANNON,pi=Math.PI,tau=2*pi,{sin,cos,abs,sqrt,hypot,atan2,floor,min,max,pow}=Math;
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), rand=(a=0,b=1)=>a+Math.random()*(b-a), pick=a=>a[floor(rand(0,a.length))];
const dir=a=>vec(sin(a),0,cos(a)),ease=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const el=id=>document.getElementById(id);
const L=1.68, navy=0x19324c, cream=0xfff2ce, white=0xfffdf0, gold=0xffbd22, coral=0xff5638, teal=0x10caa5;
const cash=n=>'₹'+Math.round(n).toLocaleString('en-IN');
let game,view,ui,audio,fx;
const input={held:{}, aim:null, joy:null, down:false, drag:0, mobile:matchMedia('(pointer:coarse)').matches};
const storage={read(key,def){try{return JSON.parse(localStorage.getItem('ki.v1.'+key))??def}catch{return def}},set(key,v){try{localStorage.setItem('ki.v1.'+key,JSON.stringify(v))}catch{}}};
let prefs=storage.read('prefs',{quality:'Auto',shake:true,fx:true,sound:true});
let best=storage.read('records',{score:0,peak:0,chain:0,down:0,throws:0,achievements:[],grade:'–',runs:0});
const freshChain=()=>({keys:new Set(),targets:new Set(),depth:0});
function group(p,x=0,y=0,z=0){const o=new T.Group();if(p)p.add(o);o.position.set(x,y,z);return o}
function mesh(p,g,m,x=0,y=0,z=0,shadow=true){
 const o=new T.Mesh(g,m);o.castShadow=shadow;o.receiveShadow=true;o.position.set(x,y,z);if(p)p.add(o);return o
}
const sunColor=0xffedc7;
const mats=new Map(), shapes=new Map();
function mat(color,flat=false){
 if(color?.isMaterial)return color;
 const k=color+'_'+flat;
 if(!mats.has(k))mats.set(k,flat?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.69,metalness:.025}));
 return mats.get(k)
}
function cached(name,f){if(!shapes.has(name))shapes.set(name,f());return shapes.get(name)}
function orb(p,x,y,z,w,h,d,c,n=18){
 const a=mesh(p,cached('orb'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.7))),mat(c),x,y,z);
 a.scale.set(w,h,d);return a
}
// Loft elliptical rings with rounded-square cross sections, offsets, and a continuous normal field.
function loft(rows,n=24,k=1){
 const pos=[],uv=[],idx=[],curve=t=>Math.sign(t)*abs(t)**k;
 rows.forEach(([y,w,d,z=0,x=0],j)=>{
  for(let i=0;i<n;i++){
   const a=tau*i/n;pos.push(x+curve(sin(a))*w,y,z+curve(cos(a))*d);uv.push(i/n,j/(rows.length-1));
   if(j){const b=j*n+i,c=j*n+(i+1)%n;idx.push(b-n,c-n,b,c-n,c,b)}
  }
 });
 return buffer(pos,uv,idx)
}
function buffer(pos,uv,idx,col){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
}
function shape(p,rows,c,x=0,y=0,z=0,k=.8,n=24){return mesh(p,loft(rows,n,k),mat(c),x,y,z)}
function cable(p,points,r,c){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>vec(...a))),12,r,7,false),mat(c))
}
function canvasTex(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function disposeGroup(g){
 g.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});
 g.removeFromParent()
}
