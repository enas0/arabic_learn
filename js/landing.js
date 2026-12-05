import {load,data} from './storage.js';
import {$,esc,speak,errBox} from './app.js';
const s=load();document.body.classList.toggle('no-anim',!s.settings.anim);
$('#menu').onclick=()=>{const l=$('#links');const o=l.classList.toggle('open');$('#menu').setAttribute('aria-expanded',o)};
document.querySelectorAll('#links a').forEach(a=>a.addEventListener('click',()=>$('#links').classList.remove('open')));
if(s.user)document.querySelectorAll('[data-start]').forEach(a=>{a.href='pages/dashboard.html';if(a.dataset.start==='nav')a.textContent='Continue Learning'});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(e=>io.observe(e));
(async()=>{try{
  const [v,q,ach,lv]=await Promise.all([data('vocabulary'),data('questions'),data('achievements'),data('levels')]);
  $('#cards').innerHTML=v.filter(x=>x.emoji).slice(0,3).map(x=>`<button class="card flip" aria-label="Flip card for ${esc(x.english)}" data-f="0"><div class="big">${x.emoji}</div><div class="bigar ar">${esc(x.arabic)}</div><p class="muted" data-b>Tap to reveal</p><span hidden data-a="${esc(x.english)} · ${esc(x.transliteration)}"></span></button>`).join('');
  document.querySelectorAll('.flip').forEach(b=>b.onclick=()=>{const on=b.dataset.f==='1';b.dataset.f=on?'0':'1';b.querySelector('[data-b]').textContent=on?'Tap to reveal':b.querySelector('[data-a]').dataset.a;if(!on)speak(b.querySelector('.bigar').textContent)});
  const z=q.find(x=>x.type==='multiple-choice'&&x.arabicText&&x.lessonId==='lesson-003');
  $('#quiz').innerHTML=`<h3>${esc(z.question)}</h3><div class="opts">${z.options.map(o=>`<button class="opt">${esc(o)}</button>`).join('')}</div><div id="qfb" aria-live="polite"></div>`;
  $('#quiz').onclick=e=>{const b=e.target.closest('.opt');if(!b)return;const ok=b.textContent===z.correctAnswer;b.classList.add(ok?'right':'wrong');$('#qfb').innerHTML=`<div class="fb ${ok?'ok':'no'}">${ok?'Correct! +10 XP':'Not quite.'} ${esc(z.explanation)}</div>`};
  $('#badges').innerHTML=ach.slice(0,4).map(a=>`<div class="card badge"><div class="bi">${a.icon}</div><b>${esc(a.name)}</b><p class="muted">${esc(a.description)}</p></div>`).join('');
  $('#levelcards').innerHTML=lv.map(l=>`<div class="card rv show"><span class="pill">${esc(l.cefr)}</span><h3 style="margin:.6rem 0">${esc(l.name)}</h3><p class="muted">${esc(l.description)}</p></div>`).join('');
}catch(e){console.error(e);$('#cards').innerHTML=errBox(e)}})();
