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
await p.goto(url,{settleMs:+(process.env.RUHE||3000)});
// Lokale Server lassen beim Laden ab und zu eine Datei fallen. Dann fehlt die Bewegung: lieber abbrechen.
if(!await p.eval(`!!(window.gsap&&window.ScrollTrigger&&ScrollTrigger.getAll().length)`)&&!process.env.OHNE_GSAP){console.error(name,'ABBRUCH: GSAP nicht geladen');process.exit(2);}
// CSS=... haengt nur fuer die Aufnahme Regeln an die Seite.
if(process.env.CSS)await p.eval(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(process.env.CSS)};document.head.append(s);window.dispatchEvent(new Event('resize'));window.ScrollTrigger&&ScrollTrigger.refresh()})()`);
// QUER=Sekunde: ab da fahren die ZISCH-Sorten am Handy waagerecht durch, wie
// auf der Rechnerfassung der echten Seite (dort erst ab 1024 px Breite).
const Q=process.env.QUER?+process.env.QUER:null;
if(Q!==null){
// Erst einmal durchfahren: Die Etiketten entstehen erst, wenn eine Dose ins Bild kommt.
for(let i=0;i<5;i++){await p.eval(`document.querySelectorAll('.sorte')[${i}].scrollIntoView({behavior:'instant'})`);await sleep(700);}
await p.eval(`window.scrollTo({top:0,behavior:'instant'})`);await sleep(1500);
await p.eval(`(()=>{const b=document.createElement('div');b.id='quer';b.style.cssText='position:fixed;inset:0;z-index:5;overflow:hidden;display:none';
const t=document.createElement('div');t.style.cssText='display:flex;height:100%;will-change:transform';b.append(t);
document.querySelectorAll('.sorte').forEach((s,i)=>{const c=s.cloneNode(true);c.style.flex='0 0 100%';c.style.height='100%';c.style.overflow='hidden';c.querySelectorAll('.sorte__frucht,.sorte__kraut').forEach(x=>{x.style.transform='none'});t.append(c)});
document.body.append(b);b.style.display='block';t.querySelectorAll('.dose').forEach(d=>window.ZISCH&&ZISCH.dose(d,0));b.style.display='none';const s1=document.querySelector('.sorte'),gE=-70+140*innerHeight/(innerHeight+s1.offsetHeight),alt=ZISCH.dose;
// Die erste Dose dreht sich so weit, dass sie beim Ankommen genau nach vorn zeigt.
ZISCH.dose=(el,g)=>alt(el,s1.contains(el)&&g!==undefined?Math.min(0,-70+(g+70)*70/(gE+70)):g);
window.__quer=x=>{b.style.display=x<0?'none':'block';t.style.transform='translateX('+(-100*Math.max(0,x))+'%)'}})()`);}
const weich=u=>u<0?0:u>1?1:u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const quer=t=>t<Q?-1:weich((t-Q-.25)/.6)+weich((t-Q-1.1)/.6)+weich((t-Q-1.95)/.6);await p.eval('__an()');
const t0=Date.now();
const KL=(process.env.KLICK||'').split(',').filter(Boolean).map(Number);
for(let i=0;i<N;i++){if(KL.includes(i))await p.eval(`document.querySelector('[data-weiter],[data-vor],[aria-label*="chste"]').click()`);const Y=Math.round(y(i/24)*h);
 if(Q!==null)await p.eval(`__quer(${quer(i/24)})`);
 await p.send('Runtime.evaluate',{expression:`(async()=>{(window.lenis&&lenis.scrollTo)?lenis.scrollTo(${Y},{immediate:true}):window.scrollTo({top:${Y},behavior:'instant'});window.dispatchEvent(new Event('scroll'));__schritt(41.667);await __warte()})()`,awaitPromise:true});
 await p.screenshot({path:`${name}/${String(i).padStart(3,'0')}.jpg`,quality:93});}
console.log(name,N,((Date.now()-t0)/1000).toFixed(0)+'s',p.consoleErrors.slice(0,2));await b.close();
