// Shared shell, helpers and navigation.
import {load,save} from './storage.js';
export const $=(q,r=document)=>r.querySelector(q);
export const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const strip=t=>t.replace(/[\u064B-\u0652\u0670]/g,'');
export function toast(msg,ms=3200){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=msg;document.body.append(t);setTimeout(()=>t.remove(),ms)}
export function speak(text){
  const s=load();if(!s.settings.sound)return toast('Sound is turned off in Profile settings.');
  if(!('speechSynthesis' in window))return toast('Pronunciation is not supported in this browser.');
  const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=.8;
  const v=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('ar'));
  if(!v&&speechSynthesis.getVoices().length)toast('No Arabic voice found on this device; pronunciation may sound off.');
  if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}
export const errBox=e=>`<div class="err" role="alert"><b>Something went wrong.</b><br>${esc(e.message||e)}<br><small>Make sure you opened the site through a local server (see README), then refresh.</small></div>`;
export async function celebrate(fresh){for(const a of fresh){toast(`${a.icon} Achievement unlocked: ${a.name}`,4200);await new Promise(r=>setTimeout(r,900))}}
const NAV=[['dashboard','🏠','Dashboard'],['learning-path','🗺️','Learning Path'],['games','🎮','Games'],['vocabulary','📚','Vocabulary'],['ai-tutor','💬','AI Tutor'],['achievements','🏅','Achievements'],['profile','👤','Profile']];
export async function mount(page,render,{shell=true,guard=true}={}){
  const s=load();const root=$('#app');
  if(guard&&!s.user){location.replace('onboarding.html');return}
  document.body.classList.toggle('no-anim',!s.settings.anim);
  if(shell){
    const links=cls=>NAV.map(([p,i,t])=>`<a href="${p}.html" class="${p===page?'on':''}" ${p===page?'aria-current="page"':''}><span aria-hidden="true">${i}</span> ${cls?t.split(' ')[0]:t}</a>`).join('');
    root.innerHTML=`<div class="layout"><aside class="side" aria-label="Main"><a class="logo" href="../index.html"><b>ع</b>Arabic Quest</a>${links(0)}</aside><main id="main" class="main"><div class="loading">Loading…</div></main><nav class="bottom" aria-label="Main">${links(1)}</nav></div>`;
  }else root.innerHTML='<main id="main"><div class="loading">Loading…</div></main>';
  const main=$('#main');
  try{await render(main,load())}catch(e){console.error(e);main.innerHTML=errBox(e)}
}
