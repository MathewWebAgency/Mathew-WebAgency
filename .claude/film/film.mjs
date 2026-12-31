import { Browser, sleep } from '/Users/aaronmathew/.claude/skills/design-taste-frontend/scripts/lib/cdp.mjs';
import { mkdirSync, rmSync } from 'node:fs';
const [,, name, url, W, H, dsf, mob, dur, ...keys] = process.argv; // keys: t:yInVh
const K = keys.map(k=>k.split(':').map(Number)); const w=+W,h=+H, N=Math.round(+dur*24);
const INJ=`(()=>{const pn=performance.now.bind(performance),dn=Date.now.bind(Date),raf=requestAnimationFrame.bind(window),st=setTimeout.bind(window),ct=clearTimeout.bind(window);
let on=false,t0=0,d0=0,v=0,q=new Map(),id=1e6,tm=new Map();
performance.now=()=>on?t0+v:pn();Date.now=()=>on?d0+v:dn();
window.requestAnimationFrame=f=>{const i=++id;if(on)q.set(i,f);else{q.set(i,f);raf(t=>{if(!on&&q.has(i)){q.delete(i);f(t)}})}return i};
window.cancelAnimationFrame=i=>{q.delete(i)};
window.setTimeout=(f,ms=0,...a)=>{if(!on)return st(f,ms,...a);const i=++id;tm.set(i,[v+ms,()=>typeof f==='function'&&f(...a)]);return i};
window.clearTimeout=i=>{tm.delete(i);ct(i)};
window.__an=()=>{t0=pn();d0=dn();on=true};
window.__schritt=ms=>{const n=4;for(let k=0;k<n;k++){v+=ms/n;for(const[i,[t,f]]of[...tm])if(t<=v){tm.delete(i);f()}const c=[...q];q.clear();for(const[,f]of c)f(t0+v)}
for(const a of document.getAnimations()){try{a.pause();a.currentTime=(a.currentTime||0)+ms}catch(e){}}};
window.__warte=()=>new Promise(r=>{let n=0;const p=()=>{const l=[...document.querySelectorAll('video')].some(x=>x.seeking);(l&&n++<25)?st(p,12):raf(()=>raf(r))};st(p,8)});})()`;
const y=t=>{for(let i=1;i<K.length;i++)if(t<=K[i][0]){const[a,p]=K[i-1],[b,q]=K[i],u=(t-a)/(b-a);return p+(q-p)*u}return K.at(-1)[1]};
rmSync(name,{recursive:true,force:true});mkdirSync(name);
const b=await Browser.launch();const p=await b.newPage({width:w,height:h,dsf:+dsf,mobile:mob==='1'});
await p.send('Page.addScriptToEvaluateOnNewDocument',{source:INJ});
await p.goto(url,{settleMs:3000});await p.eval('__an()');
const t0=Date.now();
const KL=(process.env.KLICK||'').split(',').filter(Boolean).map(Number);
for(let i=0;i<N;i++){if(KL.includes(i))await p.eval(`document.querySelector('[data-weiter],[data-vor],[aria-label*="chste"]').click()`);const Y=Math.round(y(i/24)*h);
 await p.send('Runtime.evaluate',{expression:`(async()=>{(window.lenis&&lenis.scrollTo)?lenis.scrollTo(${Y},{immediate:true}):window.scrollTo({top:${Y},behavior:'instant'});window.dispatchEvent(new Event('scroll'));__schritt(41.667);await __warte()})()`,awaitPromise:true});
 await p.screenshot({path:`${name}/${String(i).padStart(3,'0')}.jpg`,quality:93});}
console.log(name,N,((Date.now()-t0)/1000).toFixed(0)+'s',p.consoleErrors.slice(0,2));await b.close();
