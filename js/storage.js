// Centralised, versioned LocalStorage + JSON loader. Corrupted data falls back to defaults.
const KEY='arabicquest.v1';
export const today=(d=new Date())=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const yest=()=>{const d=new Date();d.setDate(d.getDate()-1);return today(d)};
export const defaults=()=>({v:1,user:null,onboarding:{},startWorld:'world-1',xp:0,done:{},best:{},quizDone:{},prog:{},worldPaid:{},words:{fav:[],learned:[],review:[]},games:{},ach:{},streak:{count:0,last:null},daily:{},claimed:{},perfect:0,sessions:0,settings:{sound:true,anim:true}});
export function load(){try{const s=JSON.parse(localStorage.getItem(KEY));return s&&typeof s==='object'&&!Array.isArray(s)?merge(defaults(),s):defaults()}catch{return defaults()}}
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
function merge(d,s){for(const k in d){const v=s[k];if(v===undefined||v===null&&d[k]!==null)continue;
  if(isObj(d[k])){if(!isObj(v))continue;d[k]=Object.keys(d[k]).length?merge(d[k],v):v}
  else if(Array.isArray(d[k])){if(Array.isArray(v))d[k]=v}
  else if(typeof v===typeof d[k]||d[k]===null)d[k]=v}return d}
export function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch{return false}}
export const wipe=()=>localStorage.removeItem(KEY);
export const streakNow=s=>s.streak.last===today()||s.streak.last===yest()?s.streak.count:0;
export function touchStreak(s){const t=today();if(s.streak.last===t)return;s.streak.count=s.streak.last===yest()?s.streak.count+1:1;s.streak.last=t}
export const dailyOf=s=>s.daily[today()]||(s.daily[today()]={lessons:0,words:0,games:0,xp:0,perfect:0,reviews:0});
export const levelOf=xp=>Math.floor(xp/200)+1;
const cache={};
export async function data(name){
  if(!cache[name]){const r=await fetch(new URL(`../data/${name}.json`,import.meta.url));if(!r.ok)throw new Error(`Could not load ${name}.json (HTTP ${r.status})`);cache[name]=await r.json()}
  return cache[name]}
