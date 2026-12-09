// Version is replaced with the Git commit SHA at deploy time (see vercel.json) so every push updates players.
const V='__V__',C='tk-'+V,AC='tk-assets';
const A=["./","index.html","css/style.css","css/premium.css","css/pet.css","css/polish.css","css/rewards.css","css/ui2.css","js/main.js","js/car-loader.js","js/extras.js","js/content.js","js/account.js","js/gauth.js","js/vip.js","js/frames-data-a.js","js/frames-data-b.js","js/frames.js","js/board.js","js/pet.js","js/rewards.js","js/polish.js","js/shop2.js","js/world2.js","js/ui2.js","js/more.js","js/style-imgs.js","manifest.json","icon.svg","logo.png"];
const M=["models/Textures/colormap.png","models/debris-bumper.glb","models/debris-plate-a.glb","models/debris-plate-b.glb","models/debris-spoiler-a.glb","models/debris-spoiler-b.glb","models/delivery-flat.glb","models/hatchback-sports.glb","models/lights/headlight.glb","models/lights/taillight.glb","models/police.glb","models/q/Cop.glb","models/q/NormalCar1.glb","models/q/NormalCar2.glb","models/q/SUV.glb","models/q/SportsCar.glb","models/q/SportsCar2.glb","models/q/Taxi.glb","models/sedan-sports.glb","models/sedan.glb","models/style/s1.b64.0.txt","models/style/s1.b64.1.txt","models/style/s2.b64.0.txt","models/style/s2.b64.1.txt","models/style/s2.b64.2.txt","models/style/s3.b64.0.txt","models/style/s3.b64.1.txt","models/style/s4.b64.0.txt","models/style/s4.b64.1.txt","models/style/s4.b64.2.txt","models/style/s5.b64.0.txt","models/style/s5.b64.1.txt","models/style/s5.b64.2.txt","models/style/s6.b64.0.txt","models/style/s6.b64.1.txt","models/suv-luxury.glb","models/suv.glb","models/t/Textures/colormap.png","models/t/vehicle-drag-racer.glb","models/t/vehicle-monster-truck.glb","models/t/vehicle-racer-low.glb","models/t/vehicle-racer.glb","models/t/vehicle-speedster.glb","models/t/vehicle-suv.glb","models/t/vehicle-truck.glb","models/t/vehicle-vintage-racer.glb","models/t/wheel-large.glb","models/t/wheel-medium.glb","models/t/wheel-small.glb","models/taxi.glb","models/truck-flat.glb","models/van.glb"];
const X=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/DRACOLoader.js'];
const FONTS='https://fonts.googleapis.com/css2?family=Cairo:wght@600;800&family=Poppins:wght@800&display=swap';
const FX=['right','wrong','pop','win'];
const HERE=self.location.origin;

/* The list above is only a fallback: index.html is the real source of truth for the shell, so it is read
   at install time and every local script, stylesheet and icon it references is cached with the shell.
   That was the offline bug: the page's own <script> tags load before a first visit is under the service
   worker's control, so files added to the page but missing from this list were never stored, and the game
   half-loaded with no internet until the player happened to open it online a second time. */
function refs(t){const o=[],re=/(?:src|href)\s*=\s*["']([^"']+)["']/g;let m;
  while((m=re.exec(t))){const u=m[1].trim();
    if(!u||u[0]==='#'||/^(data:|blob:|mailto:|javascript:)/i.test(u))continue;
    if(/^[a-z]+:\/\//i.test(u)){try{if(new URL(u).origin!==HERE)continue}catch(e){continue}}
    if(u.indexOf('/api/')===0)continue;
    o.push(u.replace(/^\.?\//,''))}
  return o}
async function shellList(){
  const l=A.slice();
  try{const r=await fetch('index.html',{cache:'reload'});if(r&&r.ok)l.push(...refs(await r.text()))}catch(e){}
  return [...new Set(l)]
}
// the Arabic/Poppins fonts behind the Google CSS (that CSS has to be fetched with CORS to be storable)
async function fonts(c){
  try{const r=await fetch(FONTS,{mode:'cors',cache:'reload'});if(!r.ok)return;
    await c.put(FONTS,r.clone()).catch(()=>{});
    const f=[...((await r.text()).matchAll(/url\((https:[^)]+)\)/g))].map(m=>m[1]);
    await Promise.allSettled([...new Set(f)].map(u=>c.add(u)))}catch(e){}
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(C),l=await shellList();
  await Promise.allSettled([...l.map(u=>c.add(new Request(u,{cache:'reload'}))),...X.map(u=>c.add(new Request(u,{mode:'no-cors',cache:'reload'})))]);
  await fonts(c);
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const k=await caches.keys();
  await Promise.all(k.filter(n=>n!==C&&n!==AC).map(n=>caches.delete(n)));
  await self.clients.claim();
  // repair a shell that lost files to a flaky connection while installing
  try{const c=await caches.open(C);for(const u of await shellList()){if(!(await c.match(u))){try{const r=await fetch(u,{cache:'reload'});if(r&&r.ok)await c.put(u,r)}catch(e){}}}
    if(!(await c.match(FONTS)))await fonts(c);}catch(e){}
})()));

// Static files come from the cache first (instant, and works with no internet) and refresh in the
// background. The cache name carries the commit SHA, so a new deploy always starts from a fresh copy.
async function swr(r){
  const isM=new URL(r.url).pathname.indexOf('/models/')===0;
  const c=await caches.open(isM?AC:C);
  const hit=(await c.match(r))||(isM?null:await caches.match(r));
  const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone()).catch(()=>{});return res});
  net.catch(()=>{});
  if(hit)return hit;
  try{return await net}catch(e){const m=await caches.match(r);if(m)return m;throw e}
}
// Pages: the newest version when online (4s), the downloaded copy when offline or on a slow connection.
async function nav(r){
  const c=await caches.open(C);
  const p=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone()).catch(()=>{});return res});
  p.catch(()=>{});
  try{return await Promise.race([p,new Promise((_,j)=>setTimeout(j,4000))])}
  catch(e){
    const m=(await c.match(r,{ignoreSearch:true}))||(await c.match('index.html'))||(await c.match('./'));
    if(m)return m;
    throw e;
  }
}
self.addEventListener('fetch',e=>{const r=e.request;
  if(r.method!=='GET')return;
  if(new URL(r.url).pathname.indexOf('/api/')===0)return;
  e.respondWith(r.mode==='navigate'?nav(r):swr(r))});

// Background warm-up, one file at a time, only what is not cached yet: the recorded voice packs, the
// speech clips, the sound effects and the 3D car models. Started by the page a few seconds after the
// game is playable (js/more.js) and again whenever the phone comes back online.
let pf=0,again=0;
async function warm(){
  if(pf){again=1;return}
  pf=1;
  try{
    const a=await caches.open(AC),c=await caches.open(C),q=[];
    let np=18,ng=12;
    try{const r=await fetch('js/audio2.js');if(r.ok){const t=await r.text();
      const m1=/NPACK\s*=\s*(\d+)/.exec(t),m2=/NMG\s*=\s*(\d+)/.exec(t);
      if(m1)np=+m1[1];if(m2)ng=+m2[1]}}catch(e){}
    for(let i=1;i<=np;i++)q.push(['js/apack'+i+'.js',c]);               /* recorded letters and words: the core of the game */
    for(const u of M)q.push([u,a]);                                    /* 3D cars: the garage and every race */
    q.push(['assets/audio/v/manifest.json',a]);
    try{const r=await fetch('assets/audio/v/manifest.json');if(r.ok){const j=await r.json();for(const f of j)q.push(['assets/audio/v/'+f,a])}}catch(e){}
    for(const n of FX)q.push(['assets/audio/fx/'+n+'.mp3',a]);
    for(let i=0;i<ng;i++)q.push(['js/apack'+(np+1+i)+'.js',c]);        /* mini-game clips */
    for(const [u,cc] of q){
      try{if(!(await cc.match(u))){const r=await fetch(u);if(r&&r.ok)await cc.put(u,r)}}catch(e){}
      await new Promise(r=>setTimeout(r,120));
    }
  }catch(e){}
  pf=0;
  if(again){again=0;warm()}
}
self.addEventListener('message',e=>{const d=e.data;if(d&&d.t==='prefetch')e.waitUntil(warm())});
