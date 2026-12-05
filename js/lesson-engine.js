// Generic lesson/quiz engine: everything is built from JSON, so new lessons need no code changes.
import {data,save,today,dailyOf} from './storage.js';
import {mount,esc,$,speak,toast,celebrate,shuffle} from './app.js';
import {status,nextLesson,awardXp,checkAchievements} from './progress.js';
const P=new URLSearchParams(location.search);
mount('lesson',async(main,s)=>{
  const [lessons,worlds,vocab,Q,quizzes]=await Promise.all(['lessons','worlds','vocabulary','questions','quizzes'].map(data));
  const qid=P.get('quiz'),id=P.get('id');const isQuiz=!!qid;
  const item=isQuiz?quizzes.find(x=>x.id===qid):lessons.find(x=>x.id===id);
  if(!item){main.innerHTML=`<div class="lwrap"><div class="err">That ${isQuiz?'quiz':'lesson'} could not be found.</div><p><a class="btn" href="learning-path.html">Back to the path</a></p></div>`;return}
  const {st}=status(s,lessons,worlds,quizzes);
  if(st[item.id]==='locked'){main.innerHTML=`<div class="lwrap"><div class="card"><h2>🔒 Not unlocked yet</h2><p class="muted">Finish the earlier lessons first.</p><a class="btn primary" href="learning-path.html">Back to the path</a></div></div>`;return}
  const world=worlds.find(w=>w.id===item.worldId);const V=id=>vocab.find(v=>v.id===id);
  const qs=isQuiz?item.questionIds.map(i=>Q.find(q=>q.id===i)).filter(Boolean):Q.filter(q=>q.lessonId===item.id);
  if(!qs.length){main.innerHTML='<div class="lwrap err">This item has no questions yet.</div>';return}
  const half=Math.ceil(qs.length/2);let steps=[{t:'intro'}];
  if(!isQuiz){item.vocabIds.forEach(v=>steps.push({t:'vocab',v:V(v)}));steps.push({t:'explain'},{t:'examples'});qs.slice(0,half).forEach(q=>steps.push({t:'q',q,part:'Practice'}));qs.slice(half).forEach(q=>steps.push({t:'q',q,part:'Final check'}))}
  else qs.forEach(q=>steps.push({t:'q',q,part:'Quiz'}));
  steps.push({t:'done'});
  const saved=s.prog[item.id];let i=saved&&!s.done[item.id]&&!s.quizDone[item.id]?Math.min(saved.i,steps.length-2):0,correct=saved&&i>0?saved.c:0,answered=false;
  const persist=()=>{s.prog[item.id]={i,c:correct};save(s)};
  function render(){
    const t=steps[i],pct=Math.round(i/(steps.length-1)*100);answered=false;let body='',cont='Continue',dis=false;
    if(t.t==='intro')body=`<h1>${esc(item.title)}</h1><p class="muted" style="margin:.6rem 0">${esc(item.description||'Answer the questions to test what you know.')}</p>${isQuiz?`<p>Pass mark: ${item.minScore}%</p>`:`<h3>You will learn to</h3><ul style="margin:.6rem 0 0 1.2rem">${item.objectives.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>`}`,cont="Let's go";
    if(t.t==='vocab'){const v=t.v;body=`<div class="vcard">${v.image?`<img src="${esc(v.image)}" alt="${esc(v.english)}" loading="lazy" style="margin:auto;max-height:160px;border-radius:16px" onerror="this.remove()">`:`<div class="big" aria-hidden="true">${v.emoji||'📝'}</div>`}<div class="bigar ar">${esc(v.arabic)}</div><h2>${esc(v.english)}</h2><p class="muted">${esc(v.transliteration)} · ${esc(v.partOfSpeech)}</p><button class="btn sm" id="say">🔊 Listen</button><div class="card" style="margin-top:1.2rem;background:var(--bg)"><div class="ar" style="font-size:1.3rem">${esc(v.exampleArabic)}</div><p class="muted">${esc(v.exampleEnglish)}</p></div></div>`}
    if(t.t==='explain')body=`<h2>Quick explanation</h2><p style="margin-top:.8rem;font-size:1.1rem">${esc(item.explanation)}</p>`;
    if(t.t==='examples')body=`<h2>Examples</h2>${item.examples.map(e=>`<div class="ex"><div class="ar">${esc(e.arabic)}</div><div class="muted">${esc(e.english)}</div></div>`).join('')}`;
    if(t.t==='q'){const q=t.q;body=`<span class="pill">${t.part}</span><h2 style="margin-top:.6rem">${esc(q.question)}</h2>${q.arabicText?`<p class="ar bigar" style="text-align:center">${esc(q.arabicText)}</p>`:''}<div class="opts">${q.options.map(o=>`<button class="opt ${/[\u0600-\u06FF]/.test(o)?'ar':''}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;dis=true}
    if(t.t==='done')return finish();
    main.innerHTML=`<div class="lwrap fade"><div class="lbar"><a class="icon-btn" style="display:grid;place-items:center;text-decoration:none" href="learning-path.html" aria-label="Exit lesson">✕</a><div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><small class="muted">${pct}%</small></div><p class="muted" style="margin-bottom:.8rem">${world?world.icon+' '+esc(world.title)+' · ':''}${item.duration?'⏱ '+item.duration+' min':'Quiz'}</p><div class="card">${body}<div class="row between" style="margin-top:1rem"><button class="btn" id="back" ${i===0?'disabled':''}>Back</button><button class="btn primary" id="next" ${dis?'disabled':''}>${cont}</button></div></div></div>`;
    $('#back').onclick=()=>{i--;render()};$('#next').onclick=()=>{i++;persist();render()};
    if(t.t==='vocab'){$('#say').onclick=()=>speak(t.v.arabic)}
    if(t.t==='q')main.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(answered)return;answered=true;const q=t.q,ok=b.dataset.o===q.correctAnswer;if(ok)correct++;
      main.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.dataset.o===q.correctAnswer)x.classList.add('right')});if(!ok)b.classList.add('wrong');
      $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}"><b>${ok?'Correct! 🎉':'Not quite — good try!'}</b><br>${esc(q.explanation)}</div>`;$('#next').disabled=false;$('#next').textContent=i===steps.length-2?'See results':'Continue';$('#next').focus()});
  }
  async function finish(){
    const total=qs.length,score=Math.round(correct/total*100),min=item.minScore??50,pass=score>=min,perfect=correct===total;
    const first=isQuiz?!s.quizDone[item.id]:!s.done[item.id];let xp=0,newWords=0,extra='';
    if(pass){
      if(first){xp=qs.filter(()=>false).length+correct*10+item.xp;if(perfect)xp+=30;
        if(isQuiz)s.quizDone[item.id]={score,date:today()};else{s.done[item.id]={score,date:today()};
          const before=s.words.learned.length;item.vocabIds.forEach(v=>{if(!s.words.learned.includes(v))s.words.learned.push(v)});newWords=s.words.learned.length-before;
          const w=worlds.find(w=>w.id===item.worldId);if(w&&w.lessonIds.every(l=>s.done[l])&&!s.worldPaid[w.id]){s.worldPaid[w.id]=true;xp+=100;extra=`<p>🌍 World complete! +100 XP</p>`}
          dailyOf(s).lessons++;dailyOf(s).words+=newWords}
        if(perfect){s.perfect++;dailyOf(s).perfect++}}
      s.best[item.id]=Math.max(s.best[item.id]||0,score);delete s.prog[item.id];s.sessions++;awardXp(s,xp);save(s);
    }else{delete s.prog[item.id];save(s)}
    const {st:st2}=status(s,lessons,worlds,quizzes);const nx=isQuiz?null:nextLesson(lessons,st2,item.order);
    main.innerHTML=`<div class="lwrap fade"><div class="card" style="text-align:center"><div class="big pop">${pass?(perfect?'🏆':'🎉'):'💪'}</div><h1>${pass?(isQuiz?'Quiz complete!':'Lesson complete!'):'Almost there!'}</h1><p class="muted" style="margin:.6rem 0">${pass?'Great work.':`You need ${min}% to pass. Review the lesson and try again.`}</p><div class="grid g3" style="margin:1.2rem 0"><div class="stat"><b>${score}%</b><small>Score (${correct}/${total})</small></div><div class="stat"><b>+${xp}</b><small>XP earned</small></div>${isQuiz?'':`<div class="stat"><b>${first?newWords:0}</b><small>New words</small></div>`}</div>${extra}${pass&&!first?'<p class="muted">You have already earned XP here, so this replay gives none.</p>':''}${pass?`<p><span class="pill ok">✓ Completed</span></p>`:''}<div class="row" style="justify-content:center;margin-top:1.2rem">${pass?'':`<a class="btn primary" href="lesson.html?${isQuiz?'quiz':'id'}=${item.id}">Try again</a>`}${nx&&pass?`<a class="btn primary" href="lesson.html?id=${nx.id}">Next lesson: ${esc(nx.title)}</a>`:''}<a class="btn" href="learning-path.html">Back to path</a></div></div></div>`;if(pass)checkAchievements(s).then(celebrate);
  }
  render();
},{shell:false});
