import {mount,esc,$} from './app.js';
import {reply,reset,MODE} from './tutor-engine.js';
const PROMPTS=['Teach me how to introduce myself','Correct my Arabic sentence','Explain this Arabic word','Practice a restaurant conversation','Give me a vocabulary quiz'];
mount('ai-tutor',async main=>{
  main.innerHTML=`<h1>Practice Arabic with Your Personal Tutor</h1><p class="muted" style="margin:.4rem 0 1rem">Ask questions, practice conversations, and improve your Arabic.</p><div class="fb no" role="note">ℹ️ This is a <b>simulated tutor</b> that follows predefined rules. It is not a real AI model and can only check a few common mistakes.</div><div class="chat" id="chat" role="log" aria-live="polite"></div><div class="chips" id="chips">${PROMPTS.map(p=>`<button class="chip">${esc(p)}</button>`).join('')}</div><div class="row" style="flex-wrap:nowrap"><input id="in" type="text" aria-label="Your message" placeholder="Type in English or Arabic…" autocomplete="off"><button class="btn primary" id="send">Send</button><button class="btn" id="clr" aria-label="Clear conversation">Clear</button></div>`;
  const chat=$('#chat');
  const add=(who,t,tag)=>{const d=document.createElement('div');d.className='msg '+who;d.innerHTML=`<span ${/[\u0600-\u06FF]/.test(t)&&who==='u'?'dir="auto"':'dir="auto"'}>${esc(t)}</span>${tag?`<small>Simulated tutor · rule-based</small>`:''}`;chat.append(d);chat.scrollTop=chat.scrollHeight};
  const hello=()=>add('t','مَرْحَبًا! I am your practice tutor. Pick a prompt below or type a message.',1);
  async function send(t){t=t.trim();if(!t)return;add('u',t);$('#in').value='';try{const r=await reply(t);add('t',r.text,r.source===MODE)}catch(e){add('t','Sorry, I could not load my lesson rules. Please refresh and try again.')}}
  $('#send').onclick=()=>send($('#in').value);$('#in').onkeydown=e=>{if(e.key==='Enter')send(e.target.value)};
  $('#chips').onclick=e=>{const c=e.target.closest('.chip');if(c)send(c.textContent)};
  $('#clr').onclick=()=>{chat.innerHTML='';reset();hello()};hello();
});
