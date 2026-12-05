// Tutor response engine — separate from the UI.
// SIMULATED: rule-based, uses data/tutor-rules.json. Not an AI model.
// INTEGRATION POINT: to use a real AI, replace the body of reply() with
//   fetch('/api/tutor',{method:'POST',body:JSON.stringify({message:text})})
// pointing to YOUR backend/serverless function. Never put API keys in this file.
import {data} from './storage.js';
export const MODE='simulated';
const norm=t=>t.replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/\s+/g,' ').trim();
const state={pending:null,rest:-1};
export const reset=()=>{state.pending=null;state.rest=-1};
export async function reply(text){
  const [R,vocab]=await Promise.all([data('tutor-rules'),data('vocabulary')]);
  const t=text.trim(),low=t.toLowerCase(),n=norm(t);const out=(m,extra)=>({text:m,source:MODE,...extra});
  if(state.pending){const p=state.pending;state.pending=null;const ok=low.includes(p.en.toLowerCase());const nx=await quiz(vocab);
    return out(`${ok?'✅ Correct!':'❌ Not quite.'} ${p.ar} means “${p.en}”. Example: ${p.ex} — ${p.exEn}\n\nNext question: ${nx}`)}
  if(state.rest>=0){const r=R.restaurant,cur=r[state.rest];state.rest++;if(state.rest>=r.length){state.rest=-1;return out(`That was a nice conversation! ✅\nWant another? Ask me for a quiz.`)}const nx=r[state.rest];return out(`${nx.ar}\n(${nx.en})\n\n💡 ${nx.hint}`)}
  const hit=R.corrections.find(c=>n.includes(norm(c.wrong)));
  if(hit)return out(`Found a common mistake.\n\n❌ ${hit.wrong}\n✅ ${hit.right}\n\nWhy: ${hit.why}\n\nPractice: write one more sentence using the corrected pattern.`);
  const word=vocab.find(v=>n.split(' ').includes(norm(v.arabic)))||vocab.find(v=>new RegExp(`\\b${v.english.toLowerCase().replace(/[^a-z ]/g,'')}\\b`).test(low)&&low.split(' ').length<=4);
  if(word)return out(`${word.arabic} (${word.transliteration}) — ${word.english} · ${word.partOfSpeech}\n\nExample: ${word.exampleArabic}\n${word.exampleEnglish}\n\nTry making your own sentence with ${word.arabic}.`);
  const it=R.intents.find(i=>i.keywords.some(k=>low.includes(k)));
  if(it){if(it.id==='quiz'){return out(`${it.reply}\n\n${await quiz(vocab)}`)}
    if(it.id==='restaurant'){state.rest=0;const f=R.restaurant[0];state.rest=1;return out(`${it.reply}\n\n${f.ar}\n(${f.en})\n\n💡 ${f.hint}`)}
    return out(it.reply+(it.followUp?`\n\n${it.followUp}`:''))}
  if(/[\u0600-\u06FF]/.test(t))return out(`I could not spot any of the common mistakes I know how to check in that sentence. That doesn't guarantee it is perfect — I am a simple rule-based tutor, so ask a teacher or native speaker to confirm.`);
  return out(R.fallback);
}
async function quiz(vocab){const v=vocab[Math.floor(Math.random()*vocab.length)];state.pending={ar:v.arabic,en:v.english,ex:v.exampleArabic,exEn:v.exampleEnglish};return `What does ${v.arabic} mean?`}
