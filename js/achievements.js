import {data} from './storage.js';
import {mount,esc,celebrate} from './app.js';
import {metrics,checkAchievements} from './progress.js';
mount('achievements',async(main,s)=>{
  const [A,lessons,worlds]=await Promise.all(['achievements','lessons','worlds'].map(data));
  const before=new Set(Object.keys(s.ach));const fresh=await checkAchievements(s);const m=metrics(s,lessons,worlds);
  const done=Object.keys(s.ach).length;
  main.innerHTML=`<h1>Achievements</h1><p class="muted" style="margin:.4rem 0 1.2rem">${done} of ${A.length} badges unlocked.</p><div class="grid g3" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">${[['Total XP',s.xp],['Lessons',m.lessons],['Worlds',m.worlds],['Streak 🔥',m.streak],['Words learned',m.words]].map(([l,v])=>`<div class="card stat"><b>${v}</b><small>${l}</small></div>`).join('')}</div><div class="grid g2" style="margin-top:1.2rem">${A.map(a=>{const v=Math.min(m[a.metric]||0,a.target),u=s.ach[a.id],state=u?'Unlocked':v>0?'In progress':'Locked';
    return `<article class="card badge ${u?'unl':'lockd'} ${fresh.includes(a)?'pop':''}"><div class="bi" aria-hidden="true">${a.icon}</div><h3>${esc(a.name)}</h3><p class="muted">${esc(a.description)}</p><span class="pill ${u?'ok':v>0?'':'lock'}">${state}</span>${u?`<p class="muted">Unlocked ${new Date(u).toLocaleDateString()}</p>`:`<div class="bar" style="margin-top:.7rem"><i style="width:${v/a.target*100}%"></i></div><small class="muted">${v}/${a.target}</small>`}</article>`}).join('')}</div>`;
  celebrate(fresh);
});
