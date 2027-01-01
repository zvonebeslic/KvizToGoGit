const I18N={hr:{title:'Scrollanjem do Znanja | KvizToGo',description:'Scrollaj kroz KvizToGo pitanja, odgovaraj bez vremenskog ograničenja i uči usput.',back:'← Natrag na kvizove',heading:'Scrollanjem do Znanja',copy:'Odaberi način i samo skrolaj. Bez numeriranja, bez ponavljanja pitanja.',all:'Beskrajni niz',fifty:'Nasumičnih 50',topics:'Teme ▾',know:'Znaš ovo?',placeholder:'Upiši svoj odgovor...',confirm:'Potvrdi odgovor',more:'Saznaj više',share:'Pošalji prijatelju',correct:'✓ Točno!',wrong:'✕ Netočno. Točan odgovor: ',loading:'Učitavam pitanja…',none:'Nisam pronašao pitanja za ovaj odabir.',end:'Došao si do kraja. Nema više pitanja u ovom nizu.',copied:'Pitanje i link su kopirani.',shareTitle:'KvizToGo – znaš ovo?',shareText:'Znaš ovo? 🤔',shareTail:'Provjeri znaš li odgovor na KvizToGo.',yourAnswer:'Tvoj odgovor:',acceptedShort:'Prihvaćeno',correctShort:'Točno',incorrectShort:'Netočno',perfectAnswer:'100% točno:',feedbackBtn:'Pohvale/primjedbe',feedbackTitle:'Pronašli ste grešku ili možete poboljšati pitanje? Pišite nam ovdje.',feedbackPlaceholder:'Napiši primjedbu, ispravak ili prijedlog...',feedbackSend:'Pošalji',feedbackNote:'Poruka će biti poslana izravno KvizToGo timu.'},en:{title:'Scroll to Knowledge | KvizToGo',description:'Scroll through KvizToGo questions, answer without a time limit and learn as you go.',back:'← Back to quizzes',heading:'Scroll to Knowledge',copy:'Choose a mode and keep scrolling. No numbering and no repeated questions.',all:'Endless stream',fifty:'Random 50',topics:'Topics ▾',know:'Know this one?',placeholder:'Type your answer...',confirm:'Submit answer',more:'Learn more',share:'Send to a friend',correct:'✓ Correct!',wrong:'✕ Incorrect. Correct answer: ',loading:'Loading questions…',none:'No questions found for this selection.',end:'You reached the end. There are no more questions in this stream.',copied:'Question and link copied.',shareTitle:'KvizToGo – know this one?',shareText:'Know this one? 🤔',shareTail:'See if you know the answer on KvizToGo.',yourAnswer:'Your answer:',acceptedShort:'Accepted',correctShort:'Correct',incorrectShort:'Incorrect',perfectAnswer:'100% correct:',feedbackBtn:'Praise/feedback',feedbackTitle:'Found an error or know how to improve the question? Write to us here.',feedbackPlaceholder:'Write a comment, correction, or suggestion...',feedbackSend:'Send',feedbackNote:'Your message will be sent directly to the KvizToGo team.'}};
const TOPIC_SOURCES=[['AmerickiPredsjednici.json','Američki predsjednici','U.S. Presidents'],['AntickiRim.json','Antički Rim','Ancient Rome'],['Film.json','Film','Film'],['FloraFauna.json','Flora i fauna','Flora & Fauna'],['Gaming.json','Gaming','Gaming'],['Glazba.json','Glazba','Music'],['Knjizevnost.json','Književnost','Literature'],['Umjetnost.json','Umjetnost','Art'],['Moreplovci.json','Moreplovci','Seafarers'],['Nogomet.json','Nogomet','Football'],['Sport.json','Sport','Sport'],['Zemljopis.json','Zemljopis','Geography'],['Znanost.json','Znanost','Science'],['Brendovi.json','Brendovi','Brands'],['Showbiz.json','Showbiz','Showbiz'],['povijest.json','Povijest','History']];
// Opći Scroll koristi svih 18 običnih baza; postojeći tematski izbori ostaju isti.
// Preserve the existing mixed-mode source order and deduplication priority.
const ALL_SOURCES=[...TOPIC_SOURCES.map(x=>x[0]).filter(file=>file!=='povijest.json'),'Svastara.json','povijest.json','questions-blitz.json'];
const SCROLL_TOPIC_COOLDOWN=5;
const scrollMixTopicKeys=new WeakMap();
function getScrollTopicKey(q,file){
  // Iste oznake tema kao u Bez vremena, samo za odabir sljedećeg pitanja.
  const source=String(file||'').replace(/\.json$/i,'');
  const topic=['questions-blitz','Film','Glazba','FloraFauna'].includes(source)
    ? String(q?.topic||'').trim()||(source==='questions-blitz'?'Ostalo':source)||'Ostalo'
    : source||String(q?.topic||'').trim()||'Ostalo';
  return topic.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\s_-]+/g,'');
}
const $=s=>document.querySelector(s),feed=$('#feed');let queue=[],pos=0,busy=false,endShown=false,currentLang=localStorage.getItem('kviztogo_lang')==='en'?'en':'hr';
const tx=k=>I18N[currentLang][k]||I18N.hr[k]||k;
const scrollTitle = document.title;
function applyLang() {
  document.documentElement.lang = currentLang;
  document.title = currentLang === 'en' ? document.body.dataset.titleEn : scrollTitle;
  document.querySelectorAll('[data-label-en]').forEach(el => {
    if (!el.hasAttribute('data-label-hr')) el.dataset.labelHr = el.textContent;
    el.textContent = currentLang === 'en' ? el.dataset.labelEn : el.dataset.labelHr;
  });
  $('#langBtn').dataset.currentLang = currentLang;
  $('#langBtn').setAttribute('aria-label',currentLang === 'hr' ? 'Promijeni jezik na engleski' : 'Switch language to Croatian');
  document.querySelectorAll('.q').forEach(refreshCardLanguage);
}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function norm(s){return String(s??'').toLocaleLowerCase('hr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9čćđšž ]/gi,'').replace(/\s+/g,' ').trim()}
function dist(a,b){a=norm(a);b=norm(b);const m=Array(b.length+1).fill(0).map((_,i)=>i);for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return m[b.length]}
function allowed(n){return n<=3?0:n<=4?1:n<=7?2:n<=11?3:n<=15?4:4+Math.floor((n-15)/5)}
function correct(input,answers){const x=norm(input);return answers.some(a=>{const y=norm(a);return x===y||dist(x,y)<=allowed(y.length)})}
function getMatchInfo(input,answers){const x=norm(input);let best=null;for(const a of answers||[]){const y=norm(a),d=dist(x,y),maxLen=Math.max(x.length,y.length,1),score=Math.max(0,Math.round((1-d/maxLen)*100)),exact=x===y;if(exact||d<=allowed(y.length)){if(!best||score>best.score)best={answer:String(a),score,exact,distance:d}}}return best}
function shareKey(text){let h=2166136261;const v=norm(text);for(let i=0;i<v.length;i++){h^=v.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
function wrapLines(ctx,text,maxWidth){const words=String(text||'').split(/\s+/);const lines=[];let line='';for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);return lines}
async function questionImageFile(question){const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const c=canvas.getContext('2d');c.fillStyle='#0b1220';c.fillRect(0,0,1080,1350);const g=c.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#162235');g.addColorStop(1,'#101b2d');c.fillStyle=g;c.roundRect(55,55,970,1240,38);c.fill();c.fillStyle='#fff';c.font='900 76px system-ui, sans-serif';c.fillText('Kviz',90,155);c.fillStyle='#2f80ff';c.fillText('To',250,155);c.fillStyle='#22c55e';c.fillText('Go',335,155);c.fillStyle='#86b7ff';c.font='800 34px system-ui, sans-serif';c.fillText(currentLang==='en'?'KNOW THIS ONE?':'ZNAŠ OVO?',90,255);c.fillStyle='#f5f7fb';let size=58;c.font='800 '+size+'px system-ui, sans-serif';let lines=wrapLines(c,question,880);while(lines.length>9&&size>42){size-=4;c.font='800 '+size+'px system-ui, sans-serif';lines=wrapLines(c,question,880)}const lh=Math.round(size*1.28);let y=360;for(const line of lines.slice(0,10)){c.fillText(line,90,y);y+=lh}c.fillStyle='#a8b3c7';c.font='700 31px system-ui, sans-serif';c.fillText(currentLang==='en'?'Answer on kviztogo.com':'Odgovori na kviztogo.com',90,1210);const blob=await new Promise(r=>canvas.toBlob(r,'image/png',0.96));return new File([blob],'kviztogo-pitanje.png',{type:'image/png'})}
async function load(files){
  feed.innerHTML='<div class="loading">'+tx('loading')+'</div>';
  const sets=await Promise.all(files.map(async f=>{try{const r=await fetch('pitanja/'+f+'?v='+Date.now());return r.ok?await r.json():[]}catch{return []}}));
  const seen=new Set(),all=[];
  sets.forEach((rows,i)=>{
    if(!Array.isArray(rows))return;
    rows.forEach(q=>{
      if(!q||!q.question||!Array.isArray(q.answers)||!q.answers.length)return;
      const k=norm(q.question);if(seen.has(k))return;
      seen.add(k);
      scrollMixTopicKeys.set(q,getScrollTopicKey(q,files[i]));
      all.push(q);
    });
  });
  return all;
}
function mixScrollTopics(all,limit=all.length){
  const pending=shuffle(all),result=[],recent=[];
  const target=Math.min(limit,pending.length);
  while(result.length<target){
    let idx=-1,bestRank=Infinity;
    for(let i=pending.length-1;i>=0;i--){
      const key=scrollMixTopicKeys.get(pending[i])||getScrollTopicKey(pending[i]);
      const rank=recent.lastIndexOf(key);
      if(rank<bestRank){idx=i;bestRank=rank;if(rank===-1)break}
    }
    const chosen=pending.splice(idx,1)[0];
    result.push(chosen);
    recent.push(scrollMixTopicKeys.get(chosen)||getScrollTopicKey(chosen));
    if(recent.length>SCROLL_TOPIC_COOLDOWN)recent.shift();
  }
  return result;
}
async function start(mode,file,shared,sharedKey){
  feed.innerHTML='';pos=0;queue=[];endShown=false;
  const all=await load(file?[file]:ALL_SOURCES);
  if(sharedKey){
    const hit=all.find(q=>shareKey(q.question)===sharedKey);queue=hit?[hit]:[];
  }else if(shared){
    const n=norm(shared),hit=all.find(q=>norm(q.question)===n);queue=hit?[hit]:[];
  }else if(!file&&(mode==='all'||mode==='50')){
    queue=mixScrollTopics(all,mode==='50'?50:all.length);
  }else{
    queue=shuffle(all);if(mode==='50')queue=queue.slice(0,50);
  }
  feed.innerHTML='';render(12);if(!queue.length)feed.innerHTML='<div class="end">'+tx('none')+'</div>';
}
function render(n) {
  if (busy || !queue.length) return;
  busy = true;
  const end = Math.min(pos + n, queue.length);
  for (; pos < end; pos++) feed.append(card(queue[pos]));
  if (pos >= queue.length && !endShown) {
    endShown = true;
    const e = document.createElement("div");
    e.className = "end";
    e.textContent = tx("end");
    feed.append(e);
  }
  busy = false;
  if (nextPanel?.hidden) showSuggestions();
}

const nextPanel = $('#kt-next');
async function showSuggestions() {
  // Reserve the link's space before the preview banks arrive.
  const jump = $('#kt-jump-next') || (pos < queue.length && createNextJump());
  await window.KvizNext?.show({history: queue});
  if (jump) jump.disabled = nextPanel.hidden;
}

function createNextJump() {
  // Give long feeds a direct path to the three cards below the loaded questions.
  const jump = document.createElement('button');
  jump.id = 'kt-jump-next';
  jump.type = 'button';
  jump.disabled = true;
  jump.dataset.labelHr = 'Odigraj sljedeće ↓';
  jump.dataset.labelEn = 'Play next ↓';
  jump.textContent = currentLang === 'en' ? jump.dataset.labelEn : jump.dataset.labelHr;
  jump.setAttribute('aria-controls', 'kt-next');
  jump.addEventListener('click', () => {
    nextPanel.tabIndex = -1;
    nextPanel.focus({preventScroll: true});
    nextPanel.scrollIntoView({block: 'start', behavior: 'instant'});
  });
  $('.kt-heading').append(jump);
  return jump;
}
function refreshCardLanguage(el){el.querySelector('.know').textContent=tx('know');const inp=el.querySelector('input');if(inp&&!inp.disabled)inp.placeholder=tx('placeholder');const ok=el.querySelector('.ok');ok.title=tx('confirm');ok.setAttribute('aria-label',tx('confirm'));el.querySelector('.more').textContent=tx('more');el.querySelector('.share').textContent=tx('share');const fb=el.querySelector('.scroll-feedback-btn');if(fb)fb.textContent=tx('feedbackBtn');const ta=el.querySelector('.scroll-feedback-box textarea');if(ta)ta.placeholder=tx('feedbackPlaceholder');const fst=el.querySelector('.scroll-feedback-title');if(fst)fst.textContent=tx('feedbackTitle');const fs=el.querySelector('.scroll-feedback-send');if(fs)fs.textContent=tx('feedbackSend');const fn=el.querySelector('.scroll-feedback-note');if(fn&&!fn.dataset.changed)fn.textContent=tx('feedbackNote')}
function card(q){const el=document.createElement('article');el.className='q';el.dataset.topic=q.topic||'';el.dataset.correctAnswer=q.answers[0]||'';el.dataset.answers=JSON.stringify(q.answers||[]);el.innerHTML=`<div class="know"></div><div class="qt"></div><div class="answer"><input type="text" autocomplete="off" autocapitalize="sentences"><button class="ok"><span>✓</span></button></div><div class="scroll-answer-result"></div><div class="scroll-feedback-actions"><button class="scroll-feedback-btn" type="button"></button><button class="scroll-vote-btn scroll-like" type="button">👍</button><button class="scroll-vote-btn scroll-dislike" type="button">👎</button></div><div class="scroll-feedback-box"><div class="scroll-feedback-title"></div><textarea></textarea><button class="scroll-feedback-send" type="button"></button><div class="scroll-feedback-note"></div></div><div class="actions"><button class="more"></button><button class="share"></button></div>`;el.querySelector('.qt').textContent=q.question;refreshCardLanguage(el);const inp=el.querySelector('input'),res=el.querySelector('.scroll-answer-result'),ok=el.querySelector('.ok');function check(){if(!inp.value.trim())return;const match=getMatchInfo(inp.value,q.answers),good=!!match;el.dataset.matchedAnswer=good?match.answer:'';el.dataset.matchExact=good&&match.exact?'true':'false';el.dataset.matchReason=good?(match.exact?'exact':'tolerance'):'wrong';const safe=document.createElement('div');safe.textContent=inp.value;const user=safe.innerHTML;const main=String(q.answers[0]||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));if(good){const verdict=match.exact?tx('correctShort'):tx('acceptedShort');res.innerHTML=`<div class="scroll-history-a"><span class="label">${tx('yourAnswer')}</span> ${user}<br><span class="scroll-status good"><span>✓</span> ${verdict}</span>${match.exact?'':`<br><span class="label">${tx('perfectAnswer')}</span> <strong>${main}</strong>`}</div>`;}else{res.innerHTML=`<div class="scroll-history-a"><span class="label">${tx('yourAnswer')}</span> ${user}<br><span class="scroll-status bad"><span>✗</span> ${tx('incorrectShort')}</span><br><span class="label">${currentLang==='en'?'Correct answer:':'Točan odgovor:'}</span> <strong>${main}</strong></div>`;}res.classList.add('open');inp.disabled=true;ok.disabled=true}ok.onclick=check;inp.addEventListener('keydown',e=>{if(e.key==='Enter')check()});const fbBtn=el.querySelector('.scroll-feedback-btn'),fbBox=el.querySelector('.scroll-feedback-box'),fbText=fbBox.querySelector('textarea'),fbSend=fbBox.querySelector('.scroll-feedback-send'),fbNote=fbBox.querySelector('.scroll-feedback-note');fbBtn.onclick=()=>fbBox.classList.toggle('open');fbSend.onclick=()=>{const message=fbText.value.trim();fbNote.dataset.changed='1';if(!message){fbNote.className='scroll-feedback-note error';fbNote.textContent=currentLang==='en'?'Please write a message first.':'Prvo napiši poruku.';return}fbSend.disabled=true;fbNote.className='scroll-feedback-note';fbNote.textContent=currentLang==='en'?'Sending...':'Šaljem...';document.dispatchEvent(new CustomEvent('scroll-feedback',{detail:{card:el,message,done:(doneOk)=>{fbSend.disabled=false;fbNote.className='scroll-feedback-note '+(doneOk?'success':'error');if(doneOk){fbNote.innerHTML=currentLang==='en'?'<strong>Thank you for your feedback!</strong><br>Your message has been successfully received and will help us make KvizToGo even better. Thank you for helping us improve!':'<strong>Hvala na povratnim informacijama!</strong><br>Vaša poruka je uspješno zaprimljena i pomoći će nam da KvizToGo bude još bolji. Hvala što sudjelujete u njegovom razvoju!';fbText.value='';window.setTimeout(()=>fbBox.classList.remove('open'),2500);}else{fbNote.textContent=currentLang==='en'?'The message could not be sent. Please try again.':'Poruka nije poslana. Pokušaj ponovno.';}}}}))};for(const [sel,vote] of [['.scroll-like','like'],['.scroll-dislike','dislike']]){const b=el.querySelector(sel);b.onclick=()=>{if(b.disabled)return;el.querySelectorAll('.scroll-vote-btn').forEach(x=>x.disabled=true);document.dispatchEvent(new CustomEvent('scroll-vote',{detail:{card:el,vote,done:(doneOk)=>{if(doneOk)b.classList.add('selected');else el.querySelectorAll('.scroll-vote-btn').forEach(x=>x.disabled=false)}}}))}}el.querySelector('.more').onclick=()=>window.open('https://www.google.com/search?q='+encodeURIComponent(q.question+' '+q.answers[0]),'_blank','noopener');el.querySelector('.share').onclick=async()=>{const u=new URL('https://kviztogo.com/scroll-znanje.html');u.searchParams.set('q',shareKey(q.question));try{const file=await questionImageFile(q.question);if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],text:u.toString()});}else if(navigator.share){await navigator.share({title:tx('shareTitle'),text:u.toString()});}else{await navigator.clipboard.writeText(u.toString())}}catch{}};return el}
$('#langBtn').onclick=()=>{currentLang=currentLang==='hr'?'en':'hr';localStorage.setItem('kviztogo_lang',currentLang);applyLang()};
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting || pos >= queue.length) return;
  // A jump to the cards must not push them offscreen by adding another batch.
  if (nextPanel?.contains(document.activeElement) &&
      nextPanel.getBoundingClientRect().top < innerHeight) return;
  render(12);
}, {rootMargin:'700px'}).observe($('#sentinel'));
applyLang();
// Old shared-question URLs, old category links, and standalone pages.
(async () => {
  const p = new URLSearchParams(location.search);
  const sharedKey = p.get('q'), shared = p.get('shared');
  const page = document.body.dataset;
  if (sharedKey || shared) {
    document.querySelector('[data-scroll-choices]')?.setAttribute('hidden', '');
    await start('shared', null, shared, sharedKey);
    return;
  }
  if (page.scrollMode === 'topic') {
    if (TOPIC_SOURCES.some(([file]) => file === page.scrollSource)) await start('topic', page.scrollSource);
  } else if (page.scrollMode === '50' || page.scrollMode === 'all') {
    await start(page.scrollMode);
  }
})();
