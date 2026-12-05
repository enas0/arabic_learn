import {data,save,dailyOf} from './storage.js';
import {mount,esc,$,speak,toast,celebrate,strip} from './app.js';
import {checkAchievements} from './progress.js';
mount('vocabulary',async(main,s)=>{
  const vocab=await data('vocabulary');const W=s.words;
  const cats=[...new Set(vocab.map(v=>v.category))];
  let f={q:'',level:'',cat:'',diff:'',view:'all'};
  const has=(k,id)=>W[k].includes(id);const tog=(k,id)=>{const a=W[k],i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);save(s)};
  const sel=(id,l,opts)=>`<div><label for="${id}">${l}</label><select id="${id}"><option value="">All</option>${opts.map(o=>`<option>${esc(o)}</option>`).join('')}</select></div>`;
  main.innerHTML=`<div class="row between"><h1>My Vocabulary</h1><button class="btn primary" id="rev">Review mode</button></div><div class="card" style="margin:1rem 0"><div class="grid g3"><div><label for="q">Search</label><input id="q" type="search" placeholder="Arabic or English…"></div>${sel('lv','Level',['beginner','intermediate','advanced'])}${sel('ct','Category',cats)}${sel('df','Difficulty',['easy','medium','hard'])}<div><label for="vw">Show</label><select id="vw"><option value="all">All words</option><option value="fav">Saved</option><option value="learned">Learned</option><option value="review">Needs practice</option></select></div></div></div><p class="muted" id="cnt" aria-live="polite"></p><div class="grid g2" id="list"></div>`;
  function draw(){
    const q=f.q.trim().toLowerCase();
    const L=vocab.filter(v=>(!q||v.english.toLowerCase().includes(q)||strip(v.arabic).includes(strip(q))||v.transliteration.toLowerCase().includes(q))&&(!f.level||v.level===f.level)&&(!f.cat||v.category===f.cat)&&(!f.diff||v.difficulty===f.diff)&&(f.view==='all'||has(f.view,v.id)));
    $('#cnt').textContent=`${L.length} word${L.length===1?'':'s'}`;
    $('#list').innerHTML=L.length?L.map(v=>`<article class="card"><div class="row between"><div class="ar bigar">${esc(v.arabic)}</div>${v.image?`<img src="${esc(v.image)}" alt="${esc(v.english)}" loading="lazy" style="width:64px;height:64px;object-fit:cover;border-radius:12px" onerror="this.outerHTML='<span class=big>${v.emoji||''}</span>'">`:`<span class="big" aria-hidden="true">${v.emoji||''}</span>`}</div><h3>${esc(v.english)}</h3><p class="muted">${esc(v.transliteration)} · ${esc(v.partOfSpeech)}</p><p class="ar" style="font-size:1.15rem">${esc(v.exampleArabic)}</p><p class="muted">${esc(v.exampleEnglish)}</p><div class="row" style="margin-top:.6rem"><span class="pill">${esc(v.level)}</span><span class="pill">${esc(v.category)}</span><span class="pill">${esc(v.difficulty)}</span></div><div class="row" style="margin-top:.8rem"><button class="btn sm" data-a="say" data-id="${v.id}" aria-label="Pronounce ${esc(v.english)}">🔊</button><button class="btn sm" data-a="fav" data-id="${v.id}" aria-pressed="${has('fav',v.id)}">${has('fav',v.id)?'❤️ Saved':'🤍 Save'}</button><button class="btn sm" data-a="learned" data-id="${v.id}" aria-pressed="${has('learned',v.id)}">${has('learned',v.id)?'✅ Learned':'Mark learned'}</button></div></article>`).join(''):'<div class="empty card" style="grid-column:1/-1">No words match. Try clearing a filter or saving some words.</div>'}
  $('#list').onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const v=vocab.find(x=>x.id===b.dataset.id);
    if(b.dataset.a==='say')return speak(v.arabic);
    if(b.dataset.a==='fav')tog('fav',v.id);
    if(b.dataset.a==='learned'){tog('learned',v.id);if(has('learned',v.id)){const i=W.review.indexOf(v.id);if(i>=0)W.review.splice(i,1)}save(s)}
    draw();celebrate(await checkAchievements(s))};
  [['q','input','q'],['lv','change','level'],['ct','change','cat'],['df','change','diff'],['vw','change','view']].forEach(([id,ev,k])=>$('#'+id).addEventListener(ev,e=>{f[k]=e.target.value;draw()}));
  $('#rev').onclick=()=>review();draw();
  function review(){
    const due=vocab.filter(v=>!has('learned',v.id)||has('review',v.id));const deck=(due.length?due:vocab).slice(0,15);let i=0,know=0;
    const card=()=>{if(i>=deck.length){main.innerHTML=`<div class="card" style="text-align:center;max-width:520px;margin:auto"><div class="big">🎉</div><h2>Review complete</h2><p class="muted">${know} of ${deck.length} marked “I Know This”.</p><div class="row" style="justify-content:center;margin-top:1rem"><button class="btn primary" onclick="location.reload()">Back to vocabulary</button></div></div>`;return}
      const v=deck[i];main.innerHTML=`<div style="max-width:520px;margin:auto"><div class="row between"><button class="btn sm" onclick="location.reload()">✕ Exit</button><small>${i+1}/${deck.length}</small></div><div class="bar" style="margin:.6rem 0 1rem"><i style="width:${i/deck.length*100}%"></i></div><div class="card vcard"><div class="bigar ar">${esc(v.arabic)}</div><button class="btn sm" id="say">🔊</button><div id="rv" class="stack" style="margin-top:1rem" aria-live="polite"></div><div class="row" style="justify-content:center;margin-top:1rem"><button class="btn sm" data-r="m">Meaning</button><button class="btn sm" data-r="t">Transliteration</button><button class="btn sm" data-r="e">Example</button></div></div><div class="row" style="justify-content:center;margin-top:1rem"><button class="btn" id="more">Need More Practice</button><button class="btn primary" id="know">I Know This</button></div></div>`;
      $('#say').onclick=()=>speak(v.arabic);
      main.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const k=b.dataset.r;const h=k==='m'?`<h2>${esc(v.english)}</h2>`:k==='t'?`<p>${esc(v.transliteration)}</p>`:`<p class="ar" style="font-size:1.3rem">${esc(v.exampleArabic)}</p><p class="muted">${esc(v.exampleEnglish)}</p>`;$('#rv').insertAdjacentHTML('beforeend',h);b.disabled=true});
      const mark=k=>{dailyOf(s).reviews++;if(k){know++;if(!has('learned',v.id))W.learned.push(v.id);const x=W.review.indexOf(v.id);if(x>=0)W.review.splice(x,1)}else if(!has('review',v.id))W.review.push(v.id);save(s);i++;card()};
      $('#know').onclick=()=>mark(true);$('#more').onclick=()=>mark(false)};
    card()}
});
