import {load,data} from './storage.js';
import {mount,esc,toast} from './app.js';
import {status} from './progress.js';
mount('learning-path',async(main,s)=>{
  const [lessons,worlds,quizzes]=await Promise.all(['lessons','worlds','quizzes'].map(data));
  const {st,ok}=status(s,lessons,worlds,quizzes);const title=Object.fromEntries(lessons.map(l=>[l.id,l.title]));
  const unlockedW=w=>st[w.lessonIds[0]]!=='locked';
  const need=(q)=>{const miss=(q.requires||q.prerequisites).find(id=>!ok(id));return miss?`Complete “${title[miss]}” to unlock this.`:''};
  const node=(it,i,isQuiz)=>{const k=st[it.id];const q=isQuiz;
    return `<button class="node ${k}" data-id="${it.id}" data-q="${q?1:0}" aria-label="${esc(it.title)} — ${k}"><span class="n">${k==='done'?'✓':k==='locked'?'🔒':q?'★':i+1}</span><span><b>${esc(it.title)}</b><br><small class="muted">${q?`Quiz · ${it.questionIds.length} questions`:`${it.duration} min · ${it.xp} XP`}</small></span></button>`};
  main.innerHTML=`<h1>Learning Path</h1><p class="muted" style="margin:.4rem 0 1.5rem">Six worlds, one journey. Finish each lesson to open the next.</p>`+
  worlds.map(w=>{const ls=lessons.filter(l=>w.lessonIds.includes(l.id));const done=ls.filter(l=>st[l.id]==='done').length;const pct=Math.round(done/ls.length*100);const q=quizzes.find(z=>z.id===w.quizId);const lock=!unlockedW(w);
    return `<section class="world" aria-labelledby="${w.id}"><div class="wh ${lock?'locked':''}" style="background:linear-gradient(135deg,${w.colors[0]},${w.colors[1]})"><div class="ico" aria-hidden="true">${w.icon}</div><div style="flex:1"><h2 id="${w.id}">World ${w.order}: ${esc(w.title)}</h2><p>${esc(w.description)}</p><small>${ls.length} lessons · ${pct}% complete · ${lock?'🔒 Locked':'Unlocked'}</small><div class="bar" style="margin-top:.4rem;background:rgba(255,255,255,.35)"><i style="width:${pct}%;background:#fff"></i></div></div></div><div class="nodes">${ls.map((l,i)=>node(l,i)).join('')}${q?node(q,0,true):''}</div></section>`}).join('')+
  `<section class="card"><h3>Review quizzes</h3><div class="nodes" style="margin-top:1rem">${quizzes.filter(z=>!z.worldId).map(z=>node(z,0,true)).join('')}</div></section>`;
  main.onclick=e=>{const b=e.target.closest('.node');if(!b)return;const q=b.dataset.q==='1';const it=(q?quizzes:lessons).find(x=>x.id===b.dataset.id);
    if(st[it.id]==='locked')return toast(need(it)||'Locked');location.href=`lesson.html?${q?'quiz':'id'}=${it.id}`};
});
