// Unlock logic, XP, metrics and achievement checks.
import {data,save,touchStreak,dailyOf,streakNow} from './storage.js';
export function status(s,lessons,worlds,quizzes=[]){
  const w=worlds.find(x=>x.id===s.startWorld)||worlds[0];
  const first=Math.min(...lessons.filter(l=>l.worldId===w.id).map(l=>l.order));
  const ord=Object.fromEntries(lessons.map(l=>[l.id,l.order]));
  const ok=id=>!!s.done[id]||ord[id]<first; // lessons before the placement world count as skipped
  const st={};lessons.forEach(l=>st[l.id]=s.done[l.id]?'done':(l.prerequisites||[]).every(ok)?'open':'locked');
  quizzes.forEach(q=>st[q.id]=s.quizDone[q.id]?'done':q.requires.every(ok)?'open':'locked');
  return {st,ok,first};
}
export const nextLesson=(lessons,st,after=0)=>lessons.find(l=>l.order>after&&st[l.id]==='open')||lessons.find(l=>st[l.id]==='open');
export function metrics(s,lessons,worlds){
  const worldsDone=worlds.filter(w=>w.lessonIds.every(id=>s.done[id])).length;
  return {xp:s.xp,lessons:Object.keys(s.done).length,worlds:worldsDone,streak:streakNow(s),words:s.words.learned.length,perfect:s.perfect,games:Object.keys(s.games).filter(k=>s.games[k].plays).length,favs:s.words.fav.length};
}
export function awardXp(s,n){if(n<=0)return;s.xp+=n;dailyOf(s).xp+=n;touchStreak(s);save(s)}
export async function checkAchievements(s){
  const [A,lessons,worlds]=await Promise.all([data('achievements'),data('lessons'),data('worlds')]);
  const m=metrics(s,lessons,worlds),fresh=[];
  for(const a of A)if(!s.ach[a.id]&&(m[a.metric]||0)>=a.target){s.ach[a.id]=new Date().toISOString();fresh.push(a)}
  if(fresh.length)save(s);return fresh;
}
