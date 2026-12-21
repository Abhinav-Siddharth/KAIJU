// Canvas HUD illustrations, in a 100-unit square centered on the origin.
const ink='#14213b',paper='#fff9e7',yellow='#ffd036',orange='#ff5f39',mint='#38efba';
function line(g,points,color=ink,w=4,closed=false,fill){
 g.beginPath();for(let i=0;i<points.length;i+=2)g[i?'lineTo':'moveTo'](points[i],points[i+1]);
 if(closed)g.closePath();if(fill){g.fillStyle=fill;g.fill()}
 if(w){g.strokeStyle=color;g.lineWidth=w;g.stroke()}
}
function poly(g,p,c,b=ink,w=4){line(g,p,b,w,true,c)}
function box(g,x,y,w,h,r,c,b=ink,l=0){
 g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}if(l){g.strokeStyle=b;g.lineWidth=l;g.stroke()}
}
function dot(g,x,y,r,c,b=ink,w=0){
 g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill();if(w){g.strokeStyle=b;g.lineWidth=w;g.stroke()}
}
function icon(g,id,x,y,size,c=paper){
 g.save();g.translate(x,y);g.scale(size/100,size/100);
 if(id==='mochi'){
  dot(g,0,0,47,ink,paper,5);dot(g,0,0,43,yellow);
  poly(g,[-44,9,-54,-6,-35,-5,-48,-25,-24,-20,-33,-41,-8,-31,1,-51,13,-30],orange,ink,4);
  box(g,-39,-34,68,69,29,'#12c499',ink,5);box(g,-25,0,69,35,17,'#ffe6a5',ink,4);
  box(g,-18,-10,65,31,16,'#3ee5aa',ink,4);dot(g,35,-1,3,ink);dot(g,19,-1,3,ink);
  dot(g,-10,-8,12,paper,ink,3);dot(g,-7,-8,8,ink);dot(g,-5,-11,2.5,paper);
  line(g,[-18,-26,2,-19],ink,6);line(g,[19,-20,29,-25],ink,5);
  dot(g,-23,7,5,'#ff8366');dot(g,-30,-4,2.5,'#067d73');
  poly(g,[7,20,17,20,11,29],paper,ink,2);poly(g,[27,20,36,18,32,26],paper,ink,2)
 }else if(id==='timer'){
  box(g,-15,-49,30,17,4,orange,ink,6);line(g,[0,-33,0,-44],ink,8);line(g,[25,-19,35,-32],yellow,12);
  dot(g,0,6,40,yellow,ink,5);dot(g,0,6,29,paper,ink,4);
  line(g,[0,-13,0,7,15,13],ink,7)
 }else if(id==='clip'){
  g.rotate(-.14);box(g,-35,-39,70,84,8,yellow,ink,6);box(g,-26,-29,52,63,4,paper,ink,3);box(g,-17,-47,34,21,6,'#96b2ce',ink,5);
  line(g,[-15,4,-4,16,16,-9],'#17b28d',9)
 }else if(id==='bolt'){
  poly(g,[-6,-45,38,-45,10,-8,35,-8,-20,49,-9,9,-34,9],c,ink,6)
 }else if(id==='fist'){
  g.rotate(-.23);box(g,-28,4,57,41,10,orange,ink,6);box(g,-37,-27,70,52,15,c,ink,6);
  for(let j=0;j<4;j++)box(g,-39+19*j,-39+abs(1-j)*5,21,37,10,c,ink,5);
  box(g,-42,-7,45,22,12,c,ink,5);line(g,[-21,14,-11,9,-8,3],ink,5)
 }else if(id==='pause'||id==='play'){
  if(id==='pause'){for(let s of [-1,1])box(g,s*16-9,-25,18,50,4,c)}
  else poly(g,[-14,-27,26,0,-14,27],c,c,2)
 }else if(id==='sound'||id==='mute'){
  poly(g,[-31,-11,-20,-11,-3,-26,-3,26,-20,11,-31,11],c,c,4);
  if(id==='mute'){line(g,[11,-10,29,10],orange,6);line(g,[11,10,29,-10],orange,6)}
  else for(let r of [17,29]){g.beginPath();g.arc(-1,0,r,-.79,.79);g.strokeStyle=c;g.lineWidth=5;g.stroke()}
 }else if(id==='cup'){
  line(g,[-26,-29,-45,-29,-41,-8,-23,3,23,3,41,-8,45,-29,25,-29],c,8);line(g,[0,5,0,32],c,10);box(g,-23,30,46,9,3,c);
  poly(g,[-28,-40,28,-40,24,-6,13,10,0,16,-13,10,-24,-6],c,c,1)
 }
 g.restore()
}
