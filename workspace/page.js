const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* نسخ */
$$('.copy-b').forEach(b=>b.onclick=async()=>{const p=$('pre',b.closest('.code'));let ok=true;
  try{await navigator.clipboard.writeText(p.textContent)}catch{const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r);ok=document.execCommand('copy')}
  b.textContent=ok?'اتنسخ':'حدّده وانسخه';setTimeout(()=>b.textContent='نسخ',1800)});
/* الانتقال بين المشاهد */
const v=$('#res');$$('#jump .chip').forEach(b=>b.onclick=()=>{const go=()=>{v.currentTime=+b.dataset.t;v.play().catch(()=>{})};v.readyState?go():(v.addEventListener('loadedmetadata',go,{once:true}),v.load())});
v.ontimeupdate=()=>{let on=null;const B=$$('#jump .chip');B.forEach(b=>{if(v.currentTime>=+b.dataset.t-.05)on=b});B.forEach(b=>b.setAttribute('aria-pressed',b===on))};
/* شريط التقدم والقايمة */
const secs=$$('.step'),links=$$('#rail a');
const sc=()=>{const y=scrollY,h=document.documentElement;$('#nav').classList.toggle('scrolled',y>30);$('#bar').style.transform=`scaleX(${y/(h.scrollHeight-h.clientHeight)||0})`;let k=0;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)k=i});links.forEach((a,i)=>a.classList.toggle('on',i===k))};
addEventListener('scroll',sc,{passive:true});sc();
/* الفيديوهات الصامتة بتشتغل وهي ظاهرة بس */
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;if(still)$('#heroV').pause();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)e.target.pause();else if(!still&&e.target.muted)e.target.play().catch(()=>{})}),{threshold:.35});$$('video').forEach(x=>io.observe(x));
