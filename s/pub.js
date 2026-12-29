'use strict';
/* Sitelerin herkese açık kısmı: yazı ve fotoğraflar sunucudan gelir. Burada anahtar yoktur. */
(function(){
var API='https://script.google.com/macros/s/AKfycby8xH0AQWXKBOuRop4PjufVMuAGIk5DlfPf18i7bdCg4nfjJP3x864E86KrgfBqPFM_NQ/exec',P={API:API};
var get=function(q){return fetch(API+'?'+q).then(function(r){return r.json();});};
/* önce cihazdaki son hâl, sonra yenisi */
P.site=function(id,cb){var k='malta_s_'+id,o='';try{o=localStorage.getItem(k)||'';if(o)cb(JSON.parse(o));}catch(e){}
 return get('s='+encodeURIComponent(id)).then(function(j){if(!j||j.no){if(!o)cb(null);return;}var n=JSON.stringify(j);if(n===o)return;try{localStorage.setItem(k,n);}catch(e){}cb(j);}).catch(function(){if(!o)cb(null);});};
P.all=function(){return get('all=1').then(function(j){return j.l||[];}).catch(function(){return [];});};
/* fotoğraf değişmez: bir kez iner, cihazda kalır; aynı anda en çok 4 tane */
var mem={},wait=[],on=0,next=function(){if(on>=4||!wait.length)return;on++;wait.shift()().finally(function(){on--;next();});};
var C=function(f){return window.caches&&window.isSecureContext?caches.open('malta-foto').then(f).catch(function(){}):Promise.resolve();};
P.foto=function(id){if(!mem[id])mem[id]=new Promise(function(ok,no){wait.push(function(){var u=new URL('/foto/'+id,location.origin).href;
 return C(function(c){return c.match(u);}).then(function(r){return r?r.blob():get('f='+id).then(function(j){if(!j.f)throw 0;var b=atob(j.f.split(',')[1]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);var bl=new Blob([a],{type:'image/jpeg'});C(function(c){return c.put(u,new Response(bl));});return bl;});}).then(function(b){ok(URL.createObjectURL(b));}).catch(function(e){delete mem[id];no(e);});});next();});return mem[id];};
var see=window.IntersectionObserver?new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){see.unobserve(e.target);load(e.target);}});},{rootMargin:'500px'}):null;
function load(i){P.foto(i.dataset.f).then(function(u){i.src=u;i.classList.add('ok');}).catch(function(){});}
P.lazy=function(b){b.querySelectorAll('img[data-f]:not([src])').forEach(function(i){see?see.observe(i):load(i);});};
var E=P.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
P.posts=function(b,l,alt){b.innerHTML=l.map(function(x){var ph=x.ph||[];return '<article class="mp'+(ph.length?'':' yz')+'">'+(ph.length?'<div class="mf" data-n="'+ph.length+'">'+ph.map(function(f){return '<button type="button" data-mf="'+E(f)+'"><img alt="'+E(alt||'')+'" data-f="'+E(f)+'"></button>';}).join('')+'</div>':'')+(x.tx?'<p dir="auto">'+E(x.tx)+'</p>':'')+'</article>';}).join('');P.lazy(b);};
/* adres yalnız ad ya da tam bağlantı olarak yazılabilir */
P.link=function(k,v){v=String(v||'').trim();if(!v)return '';if(/^https:\/\//i.test(v)){try{var h=new URL(v).hostname;if((k==='ig'&&/(^|\.)instagram\.com$/.test(h))||(k==='tt'&&/(^|\.)tiktok\.com$/.test(h))||(k==='mp'&&/(^|\.)(google\.[a-z.]+|goo\.gl|app\.goo\.gl)$/.test(h)))return v;}catch(e){}return '';}
 var n=v.replace(/^@/,'');if(!/^[\w.]{2,40}$/.test(n))return '';return k==='ig'?'https://www.instagram.com/'+n+'/':k==='tt'?'https://www.tiktok.com/@'+n:'';};
P.ttn=function(v){var m=/^@?([\w.]{2,40})$/.exec(String(v||'').trim())||/tiktok\.com\/@([\w.]{2,40})/.exec(String(v||''));return m?m[1]:'';};
P.tel=function(v){v=String(v||'').replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632;}).replace(/[^\d+]/g,'').replace(/^\+|^00/,'');return v?(v[0]==='0'?'964'+v.slice(1):v):'';};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-mf]');if(!b)return;var L=[].map.call(b.parentNode.querySelectorAll('[data-mf]'),function(x){return x.dataset.mf;}),n=L.indexOf(b.dataset.mf),d=document.createElement('dialog');d.className='ml';
 var sh=function(){d.innerHTML='<img alt="">'+(L.length>1?'<button type="button" class="p" aria-label="‹">‹</button><button type="button" class="n" aria-label="›">›</button>':'')+'<button type="button" class="x" aria-label="×">×</button>';P.foto(L[n]).then(function(u){d.querySelector('img').src=u;}).catch(function(){});};
 d.onclick=function(v){var c=v.target.className;if(c==='p'||c==='n'){n=(n+(c==='n'?1:L.length-1))%L.length;sh();}else d.close();};d.onclose=function(){d.remove();b.focus();};document.body.appendChild(d);sh();d.showModal();});
var st=document.createElement('style');st.textContent='.mg{display:grid;grid-template-columns:minmax(0,1fr);gap:26px}@media(min-width:620px){.mg{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:1000px){.mg{grid-template-columns:repeat(3,minmax(0,1fr))}}.mp{margin:0;min-width:0}.mp p{margin:12px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.8}.mp.yz p{margin:0;font-size:1.15em}.mf{display:flex;gap:4px;overflow-x:auto;scroll-snap-type:x mandatory;border-radius:14px;touch-action:pan-x pan-y}.mf button{flex:0 0 100%;border:0;padding:0;background:#0f5a4c1c;aspect-ratio:4/5;scroll-snap-align:start;cursor:zoom-in}.mf[data-n]:not([data-n="1"]) button{flex-basis:92%}.mf img{width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .25s;border-radius:0}.mf img.ok{opacity:1}.ml{border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#04211ceb}.ml img{width:100%;height:100%;object-fit:contain}.ml button{position:absolute;border:0;background:#fff;color:#07352D;width:48px;height:48px;border-radius:50%;font-size:1.6rem;line-height:1;cursor:pointer}.ml .x{top:calc(12px + env(safe-area-inset-top));right:14px}.ml .p{left:10px;top:50%}.ml .n{right:10px;top:50%}';document.head.appendChild(st);
window.MaltaSite=P;})();
