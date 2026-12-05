// Reusable game engine. Content (words, sentences) and configuration come from JSON.
import {data,save,dailyOf} from './storage.js';
import {mount,esc,$,speak,shuffle,strip,toast,celebrate} from './app.js';
import {awardXp,checkAchievements} from './progress.js';
const AR=/[\u0600-\u06FF]/;const pick=(a,n)=>shuffle(a).slice(0,n);
mount('games',async(main,s)=>{
  const [games,vocab]=await Promise.all([data('games'),data('vocabulary')]);
  const learned=vocab.filter(v=>s.words.learned.includes(v.id));const pool=learned.length>=8?learned:vocab;
  const mk={
    'word-match':()=>({k:'match',pairs:pick(pool,4)}),
    'letter-builder':()=>{const w=pick(pool.filter(v=>!v.arabic.includes(' ')&&strip(v.arabic).length>=3&&strip(v.arabic).length<=6),1)[0];return {k:'build',prompt:`Spell: ${w.english}`,tokens:[...strip(w.arabic)],answer:strip(w.arabic),sep:'',hint:w.transliteration}},
    'picture-quiz':()=>{const e=pool.filter(v=>v.emoji),w=pick(e,1)[0];return {k:'choice',prompt:'Which picture matches this word?',ar:w.arabic,options:shuffle([w,...pick(e.filter(x=>x!==w),3)]).map(x=>x.emoji),answer:w.emoji,big:1,why:`${w.arabic} means ${w.english}.`}},
    'sentence-builder':()=>{const c=pool.map(v=>({v,t:strip(v.exampleArabic).replace(/[،؟.?!,]/g,'').split(/\s+/)})).filter(x=>x.t.length>=3&&x.t.length<=6),x=pick(c,1)[0];const t=x.v.exampleArabic.replace(/[،؟.?!,]/g,'').split(/\s+/);return {k:'build',prompt:`Build: “${x.v.exampleEnglish}”`,tokens:t,answer:t.join(' '),sep:' ',words:1}},
    'listening':()=>{const w=pick(pool,1)[0];return {k:'choice',prompt:'Listen, then choose the meaning.',say:w.arabic,options:shuffle([w,...pick(pool.filter(x=>x!==w),3)]).map(x=>x.english),answer:w.english,why:`${w.arabic} means ${w.english}.`}},
    'quick-quiz':()=>{const w=pick(pool,1)[0];return {k:'choice',prompt:`What does ${w.arabic} mean?`,options:shuffle([w,...pick(pool.filter(x=>x!==w),3)]).map(x=>x.english),answer:w.english,why:`${w.arabic} means ${w.english}.`}}};
  function list(){
    main.innerHTML=`<h1>Games Center</h1><p class="muted" style="margin:.4rem 0 1.5rem">Quick games to practise your words. XP is awarded the first time you score 50% or more.</p><div class="grid g2">${games.map(g=>{const r=s.games[g.id];return `<article class="card"><div class="row between"><h3>${esc(g.name)}</h3><span class="pill">${esc(g.difficulty)}</span></div><p class="muted" style="margin:.4rem 0">${esc(g.description)}</p><p>⏱ ~${g.minutes} min · ⭐ ${g.xp} XP ${r?.rewarded?'<span class="pill ok">Reward collected</span>':''}</p>${r?`<p class="muted">Best: ${r.best}% · Played ${r.plays}×</p>`:''}<button class="btn primary" data-g="${g.id}" style="margin-top:.8rem">Play</button></article>`}).join('')}</div>`;
    main.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>intro(games.find(g=>g.id===b.dataset.g)))}
  function intro(g){main.innerHTML=`<div class="lwrap fade" style="min-height:0"><div class="card"><h1>${esc(g.name)}</h1><p style="margin:.8rem 0">${esc(g.instructions)}</p><p class="muted">${g.rounds} ${g.seconds?'questions max · '+g.seconds+' seconds':'rounds'} · ⭐ ${g.xp} XP</p><div class="row" style="margin-top:1rem"><button class="btn" id="b">Back</button><button class="btn primary" id="go">Start</button></div></div></div>`;$('#b').onclick=list;$('#go').onclick=()=>play(g)}
  function play(g){
    let n=0,score=0,total=0,timer=null,left=g.seconds||0,ended=false;
    const stop=()=>{clearInterval(timer)};
    function round(){
      if(ended)return;if(n>=g.rounds)return end();const r=mk[g.type]();n++;const frame=(inner)=>{main.innerHTML=`<div class="lwrap fade" style="min-height:0"><div class="lbar"><button class="icon-btn" id="quit" aria-label="Quit game">✕</button><div class="bar"><i style="width:${(n-1)/g.rounds*100}%"></i></div><small>${n}/${g.rounds}</small>${g.seconds?`<b id="tm" aria-live="off">⏱ ${left}s</b>`:''}</div><div class="card" id="box">${inner}<div id="fb" aria-live="polite"></div></div></div>`;$('#quit').onclick=()=>{stop();ended=true;list()}};
      const after=ok=>{total++;if(ok)score++;const nb=document.createElement('button');nb.className='btn primary';nb.style.marginTop='1rem';nb.textContent=n>=g.rounds?'Finish':'Next';nb.onclick=round;$('#box').append(nb);nb.focus()};
      const fb=(ok,t)=>{$('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}">${ok?'✅ Correct!':'❌ Not quite.'} ${esc(t||'')}</div>`};
      if(r.k==='choice'){frame(`<h2>${esc(r.prompt)}</h2>${r.ar?`<p class="ar bigar" style="text-align:center">${esc(r.ar)}</p>`:''}${r.say?`<p style="text-align:center"><button class="btn" id="play">🔊 Play word</button></p>`:''}<div class="${r.big?'mgrid':'opts'}">${r.options.map(o=>`<button class="opt ${AR.test(o)?'ar':''}" style="${r.big?'font-size:2.4rem':''}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`);
        if(r.say)$('#play').onclick=()=>speak(r.say);let done=false;
        main.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(done)return;done=true;const ok=b.dataset.o===r.answer;main.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.dataset.o===r.answer)x.classList.add('right')});if(!ok)b.classList.add('wrong');fb(ok,r.why);after(ok)});
        if(g.seconds&&!timer){timer=setInterval(()=>{left--;const t=$('#tm');if(t)t.textContent=`⏱ ${left}s`;if(left<=0){stop();end()}},1000)}}
      if(r.k==='build'){let ans=[];const used=new Set();const sh=shuffle(r.tokens.map((t,i)=>({t,i})));let fin=false;
        const draw=()=>{$('#box').querySelector('.bx').innerHTML=`<div class="answer" aria-label="Your answer">${ans.map(a=>`<button class="tile" data-u="${a.i}" aria-label="Remove ${esc(a.t)}">${esc(a.t)}</button>`).join('')}</div><div class="tiles">${sh.map(x=>`<button class="tile" data-a="${x.i}" ${used.has(x.i)?'disabled':''}>${esc(x.t)}</button>`).join('')}</div><button class="btn sm" id="chk">Check</button>`;
          main.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(fin)return;ans.push(sh.find(x=>x.i==b.dataset.a));used.add(+b.dataset.a);draw()});
          main.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{if(fin)return;ans=ans.filter(x=>x.i!=b.dataset.u);used.delete(+b.dataset.u);draw()});
          $('#chk').onclick=()=>{if(fin)return;if(ans.length<r.tokens.length)return toast('Use all the pieces first.');fin=true;const ok=ans.map(a=>a.t).join(r.sep)===r.answer;fb(ok,`Answer: ${r.answer}`);$('#chk').remove();after(ok)}};
        frame(`<h2>${esc(r.prompt)}</h2>${r.hint?`<p class="muted">Sounds like “${esc(r.hint)}”</p>`:''}<div class="bx"></div>`);draw()}
      if(r.k==='match'){const L=shuffle(r.pairs),R=shuffle(r.pairs);let sel=null,miss=0,found=0;
        frame(`<h2>Match each Arabic word with its meaning</h2><div class="mgrid"><div class="opts">${L.map(p=>`<button class="opt ar" data-l="${p.id}">${esc(p.arabic)}</button>`).join('')}</div><div class="opts">${R.map(p=>`<button class="opt" data-r="${p.id}">${esc(p.english)}</button>`).join('')}</div></div>`);
        main.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{if(b.classList.contains('done'))return;main.querySelectorAll('[data-l]').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=b});
        main.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{if(!sel||b.classList.contains('done'))return;if(sel.dataset.l===b.dataset.r){sel.classList.remove('sel');sel.classList.add('right','done');b.classList.add('right','done');sel=null;found++;if(found===4){fb(miss===0,miss?`${miss} mistake(s).`:'Perfect board!');total+=0;score+=Math.max(0,4-miss)/4;total++;const nb=document.createElement('button');nb.className='btn primary';nb.style.marginTop='1rem';nb.textContent=n>=g.rounds?'Finish':'Next';nb.onclick=round;$('#box').append(nb);nb.focus()}}else{miss++;b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),500);toast('Not a match — try again.',1200)}})}
    }
    function end(){stop();if(ended)return;ended=true;const pct=total?Math.round(score/total*100):0;const r=s.games[g.id]||(s.games[g.id]={plays:0,best:0,rewarded:false});r.plays++;r.best=Math.max(r.best,pct);let xp=0;
      if(pct>=50&&!r.rewarded){r.rewarded=true;xp=g.xp;awardXp(s,xp)}dailyOf(s).games++;s.sessions++;save(s);
      main.innerHTML=`<div class="lwrap fade" style="min-height:0"><div class="card" style="text-align:center"><div class="big pop">${pct>=80?'🏆':pct>=50?'🎉':'💪'}</div><h1>${pct>=50?'Well done!':'Keep practising!'}</h1><div class="grid g3" style="margin:1rem 0"><div class="stat"><b>${pct}%</b><small>Score</small></div><div class="stat"><b>${Math.round(score*10)/10}/${total}</b><small>Correct</small></div><div class="stat"><b>+${xp}</b><small>XP</small></div></div>${pct>=50&&!xp?'<p class="muted">Reward already collected for this game.</p>':pct<50?'<p class="muted">Score 50% or more to earn the XP reward.</p>':''}<div class="row" style="justify-content:center;margin-top:1rem"><button class="btn primary" id="again">Play again</button><button class="btn" id="all">All games</button></div></div></div>`;
      $('#again').onclick=()=>play(g);$('#all').onclick=list;checkAchievements(s).then(celebrate)}
    round()}
  list();
});
