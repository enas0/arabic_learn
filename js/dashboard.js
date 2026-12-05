import {data,streakNow,levelOf,dailyOf,save,today} from './storage.js';
import {mount,esc,toast,speak} from './app.js';
import {status,nextLesson,metrics,awardXp,checkAchievements} from './progress.js';
mount('dashboard',async(main,s)=>{
  const [lessons,worlds,vocab,ach,dc,quizzes]=await Promise.all(['lessons','worlds','vocabulary','achievements','daily-challenges','quizzes'].map(data));
  const {st}=status(s,lessons,worlds,quizzes);const next=nextLesson(lessons,st);const m=metrics(s,lessons,worlds);
  const pct=Math.round(m.lessons/lessons.length*100);const nm=esc(s.user.name);
  const h=new Date().getHours();const greet=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
  const world=next&&worlds.find(w=>w.id===next.worldId);const prog=next&&s.prog[next.id];
  const idx=Math.floor(Date.now()/864e5)%dc.length;const c=dc[idx];const d=dailyOf(s);const cur=Math.min(d[c.metric]||0,c.target);const cKey=today()+c.id;
  const near=lessons.filter(l=>world&&l.worldId===world.id);
  const recent=Object.entries(s.ach).sort((a,b)=>b[1].localeCompare(a[1])).slice(0,3).map(([id])=>ach.find(a=>a.id===id)).filter(Boolean);
  const words=[...s.words.review,...s.words.fav,...s.words.learned].filter((v,i,a)=>a.indexOf(v)===i).slice(0,4).map(id=>vocab.find(v=>v.id===id)).filter(Boolean);
  const recs=[];if(s.words.review.length)recs.push(['📚',`Review ${s.words.review.length} word${s.words.review.length>1?'s':''} you marked for practice`,'vocabulary.html']);
  if(!Object.keys(s.games).length)recs.push(['🎮','Try your first mini-game for bonus XP','games.html']);
  recs.push(['💬','Practice with the simulated AI tutor','ai-tutor.html']);if(streakNow(s)<3)recs.push(['🔥','Learn three days in a row to unlock a badge','learning-path.html']);
  main.innerHTML=`<header class="hdr"><div><h1 style="font-size:1.8rem">${greet}, ${nm} 👋</h1><p class="muted" style="text-transform:capitalize">Level: ${esc(s.user.level)} · Daily goal ${s.user.daily} min</p></div><div class="row"><button class="icon-btn" id="bell" aria-label="Notifications">🔔</button><a class="av" href="profile.html" aria-label="Profile">${nm[0]?.toUpperCase()||'A'}</a></div></header>
  <section class="grid g3" aria-label="Progress" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"><div class="card stat"><b>${s.xp}</b><small>Total XP</small></div><div class="card stat"><b>${levelOf(s.xp)}</b><small>XP level</small></div><div class="card stat"><b>🔥 ${streakNow(s)}</b><small>Day streak</small></div><div class="card stat"><b>${m.lessons}/${lessons.length}</b><small>Lessons</small></div></section>
  <div class="card" style="margin:1rem 0"><div class="row between"><b>Overall progress</b><span>${pct}%</span></div><div class="bar" style="margin-top:.5rem"><i style="width:${pct}%"></i></div></div>
  ${next?`<section class="card hero-card" style="margin:1rem 0"><small>${prog?'Resume where you left off':'Next recommended lesson'}</small><h2 style="margin:.3rem 0">${esc(next.title)}</h2><p>${esc(next.description)}</p><p style="margin:.5rem 0 1rem">⏱ ${next.duration} min · ${world?esc(world.title):''}</p><a class="btn" href="lesson.html?id=${next.id}">${prog?'Resume Lesson':'Start Learning'}</a></section>`:`<section class="card hero-card" style="margin:1rem 0"><h2>🎉 All lessons complete!</h2><p>Replay lessons, play games or review vocabulary.</p><a class="btn" href="games.html">Play Games</a></section>`}
  <div class="grid g2">
  <section class="card"><h3>Learning journey</h3>${world?`<p class="muted">${world.icon} ${esc(world.title)}</p><div class="stack">${near.map(l=>`<a class="row" style="text-decoration:none;color:inherit" ${st[l.id]==='locked'?'':`href="lesson.html?id=${l.id}"`}><span class="pill ${st[l.id]==='done'?'ok':st[l.id]==='locked'?'lock':''}">${st[l.id]==='done'?'✓ Done':st[l.id]==='locked'?'🔒 Locked':'Open'}</span>${esc(l.title)}</a>`).join('')}</div>`:'<p class="empty">Journey complete!</p>'}<p style="margin-top:1rem"><a href="learning-path.html">View full path →</a></p></section>
  <section class="card"><h3>Daily challenge</h3><p><b>${esc(c.title)}</b></p><p class="muted">Reward: ⭐ ${c.xp} XP</p><div class="bar" style="margin:.7rem 0"><i style="width:${cur/c.target*100}%"></i></div><p class="muted">${cur}/${c.target}</p>${s.claimed[cKey]?'<span class="pill ok">Reward collected ✓</span>':cur>=c.target?'<button class="btn primary" id="claim">Collect reward</button>':`<a class="btn" href="${c.link}.html">Start Challenge</a>`}</section>
  <section class="card"><h3>Recent achievements</h3>${recent.length?recent.map(a=>`<p>${a.icon} <b>${esc(a.name)}</b></p>`).join(''):'<p class="empty">Complete a lesson to earn your first badge.</p>'}<a href="achievements.html">All achievements →</a></section>
  <section class="card"><h3>Vocabulary review</h3>${words.length?words.map(v=>`<div class="row between"><span class="ar" style="font-size:1.3rem">${esc(v.arabic)}</span><span class="muted">${esc(v.english)}</span><button class="icon-btn" data-s="${esc(v.arabic)}" aria-label="Pronounce ${esc(v.english)}">🔊</button></div>`).join(''):'<p class="empty">Words you learn or save will appear here.</p>'}<a href="vocabulary.html">Open vocabulary →</a></section></div>
  <section class="card" style="margin-top:1rem"><h3>Recommended for you</h3>${recs.map(r=>`<p><a href="${r[2]}">${r[0]} ${esc(r[1])}</a></p>`).join('')}</section>`;
  main.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>speak(b.dataset.s));
  document.getElementById('bell').onclick=()=>toast(recs.length?`💡 ${recs[0][1]}`:'No new notifications.');
  const cl=document.getElementById('claim');if(cl)cl.onclick=async()=>{if(s.claimed[cKey])return;s.claimed[cKey]=true;awardXp(s,c.xp);const f=await checkAchievements(s);toast(`+${c.xp} XP collected!`);setTimeout(()=>location.reload(),900)};
});
