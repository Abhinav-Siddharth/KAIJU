import fs from 'node:fs';
const read = name => fs.readFileSync(name,'utf8');
const files = ['rules','core','graphics','city','mochi','vehicles','effects','physics','audio','evolution','game','icons','hud','interface','main'];
const app = files.map(file=>read('src/'+file+'.js')).join('\n');
const credits=['THREE','CANNON','LILITA','BARLOW','NOTO','LATO'].map(f=>read('vendor/'+f+'.txt')).join('\n');
const inline = s=>s.replace(/<\/script/gi,'<\\/script');
const lib=['three','cannon'].map(f=>inline(read('vendor/'+f+'.min.js'))).join('\n;');
const page=read('src/index.html').replace('/*STYLES*/',()=>read('src/style.css').replace(/(Lilita|Barlow|Signs|Money)\.ttf/g,f=>'data:font/ttf;base64,'+fs.readFileSync('vendor/'+f).toString('base64')))
.replace('<!--APP-->',()=>'<script>'+lib+'</script>\n<script>(()=>{\n"use strict";\n'+inline(app)+'\n})();</script>\n<!--\n'+credits+'-->');
fs.writeFileSync('index.html',page);
console.log('Offline page built:', Buffer.byteLength(page),'bytes');
