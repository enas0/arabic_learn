import {load,save,data,today} from './storage.js';
import {mount,esc,$} from './app.js';
const GOALS=['Travel','Everyday Conversations','Study','Work','Personal Interest'];
const LEVELS=[['Complete Beginner','beginner','world-1'],['I Know Some Arabic','beginner','world-2'],['Intermediate','intermediate','world-3'],['Advanced','advanced','world-5'],['I Am Not Sure','beginner','world-1']];
const MINS=[5,10,15,20];const STEPS=['welcome','goal','level','daily','placement','result'];
mount('onboarding',async(main,s)=>{
  const [worlds,pt]=await Promise.all([data('worlds'),data('placement')]);
  const a=Object.assign({name:s.user?.name||'',goal:null,level:null,daily:null,score:null},s.onboarding);
  let i=0,qi=0,testing=false,right=0,pick=null;
  const persist=()=>{s.onboarding=a;save(s)};
  const rec=()=>{if(a.score!=null){const lv=a.score>=pt.thresholds.advanced?'advanced':a.score>=pt.thresholds.intermediate?'intermediate':'beginner';return {lv,w:{beginner:'world-1',intermediate:'world-3',advanced:'world-5'}[lv]}}
    const L=LEVELS.find(x=>x[0]===a.level);return L?{lv:L[1],w:L[2]}:{lv:'beginner',w:'world-1'}};
  const dots=()=>`<div class="row" role="progressbar" aria-valuemin="1" aria-valuemax="6" aria-valuenow="${i+1}" aria-label="Step ${i+1} of 6" style="margin-bottom:1.5rem">${STEPS.map((_,k)=>`<span style="flex:1;height:6px;border-radius:9px;background:${k<=i?'var(--sky)':'var(--lav)'}"></span>`).join('')}</div>`;
  const choice=(list,key,label=x=>x)=>`<div class="opts" role="radiogroup">${list.map(x=>`<button class="opt ${a[key]===(x[0]??x)?'sel':''}" role="radio" aria-checked="${a[key]===(x[0]??x)}" data-v="${esc(x[0]??x)}">${esc(label(x[0]??x))}${key==='daily'?' min':''}</button>`).join('')}</div>`;
  function view(){
    let body='',skip=false,next='Continue',ok=true,msg='';
    const t=STEPS[i];
    if(t==='welcome'){body=`<h1>Let's Start Your Arabic Journey!</h1><p class="muted" style="margin:.8rem 0 1.2rem">First, what should we call you?</p><label for="nm">First name</label><input id="nm" type="text" maxlength="30" autocomplete="given-name" value="${esc(a.name)}">`;msg='Please enter your first name.'}
    if(t==='goal'){body=`<h2>Why do you want to learn Arabic?</h2>${choice(GOALS,'goal')}`;skip=true}
    if(t==='level'){body=`<h2>What is your current level?</h2>${choice(LEVELS,'level')}`;skip=true}
    if(t==='daily'){body=`<h2>How much time can you learn each day?</h2>${choice(MINS,'daily',x=>x)}`;skip=true}
    if(t==='placement'){
      if(!testing){body=`<h2>Want to check your level?</h2><p class="muted" style="margin:.8rem 0">A quick ${pt.questions.length}-question test helps us pick the best starting point. It's optional.</p>`;next='Take the test';skip=true}
      else{const q=pt.questions[qi];body=`<p class="muted">Question ${qi+1} of ${pt.questions.length}</p><h2>${esc(q.question)}</h2>${q.arabicText?`<p class="ar bigar" style="text-align:center">${esc(q.arabicText)}</p>`:''}<div class="opts">${q.options.map(o=>`<button class="opt ${/[\u0600-\u06FF]/.test(o)?'ar':''} ${pick===o?'sel':''}" data-p="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;next=qi+1<pt.questions.length?'Next':'Finish';ok=pick!==null;msg='Pick an answer to continue.'}}
    if(t==='result'){const r=rec(),w=worlds.find(x=>x.id===r.w);const nm=esc(a.name.trim());
      body=`<div style="text-align:center"><div class="big">🎉</div><h1>Welcome, ${nm}!</h1><p class="muted" style="margin:.8rem 0">${a.score!=null?`You scored ${a.score}/${pt.questions.length}. `:''}${{beginner:'We will begin with the basics so you build a strong foundation.',intermediate:'You already know the basics, so we will focus on everyday communication.',advanced:'You are ready for tenses and more formal Arabic.'}[r.lv]}</p><div class="card" style="text-align:left"><span class="pill">Recommended level</span><h2 style="text-transform:capitalize;margin:.4rem 0">${r.lv}</h2><span class="pill">Starting world</span><h3 style="margin-top:.4rem">${w.icon} ${esc(w.title)}</h3><p class="muted">${esc(w.description)}</p></div></div>`;next='Start My Journey'}
    main.innerHTML=`<div class="lwrap fade" style="max-width:560px">${dots()}<div class="card">${body}<div id="msg" class="muted" role="alert" style="min-height:1.4rem;color:#b43c3c"></div><div class="row between" style="margin-top:.8rem"><button class="btn" id="back" ${i===0&&!testing?'disabled':''}>Back</button><div class="row">${skip?'<button class="btn" id="skip">Skip</button>':''}<button class="btn primary" id="next">${next}</button></div></div></div></div>`;
    const nm=$('#nm');if(nm){nm.oninput=()=>{a.name=nm.value};nm.focus();nm.onkeydown=e=>{if(e.key==='Enter')$('#next').click()}}
    main.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=b.dataset.v;a[t==='level'?'level':t==='goal'?'goal':'daily']=t==='daily'?+v:v;persist();view()});
    main.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pick=b.dataset.p;view()});
    $('#back').onclick=()=>{if(testing){if(qi>0){qi--;right=0;pick=null}else testing=false}else i--;view()};
    const go=()=>{testing=false;i++;persist();view()};
    if(skip)$('#skip').onclick=()=>{if(t==='placement'){a.score=null}go()};
    $('#next').onclick=()=>{
      if(!ok){$('#msg').textContent=msg;return}
      if(t==='welcome'){a.name=a.name.trim();if(!a.name){$('#msg').textContent=msg;return}return go()}
      if(t==='placement'){if(!testing){testing=true;qi=0;right=0;pick=null;return view()}
        if(pick===pt.questions[qi].correctAnswer)right++;pick=null;
        if(qi+1<pt.questions.length){qi++;return view()}a.score=right;return go()}
      if(t==='result'){const r=rec();const lv=LEVELS.find(x=>x[0]===a.level);
        s.user={name:a.name.trim(),goal:a.goal||'Personal Interest',level:r.lv,daily:a.daily||10,joined:s.user?.joined||today()};s.startWorld=r.w;s.onboarding=a;save(s);location.href='dashboard.html';return}
      go()};
  }
  view();
},{shell:false,guard:false});
