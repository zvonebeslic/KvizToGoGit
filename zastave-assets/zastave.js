(() => {
  'use strict';
  const $ = id => document.getElementById('flags-' + id);
  let lang = 'hr';
  try { lang = localStorage.getItem('kviztogo_lang') === 'en' ? 'en' : 'hr'; } catch (_) {}
  const tx = (hr, en) => lang === 'en' ? en : hr;
  const setLanguage = () => {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-en]').forEach(node => {
      if (node.dataset.hr === undefined) node.dataset.hr = node.textContent;
      node.textContent = tx(node.dataset.hr, node.dataset.en);
    });
    const btn = $('lang');
    if (btn) { btn.dataset.currentLang = lang; btn.setAttribute('aria-label', tx('Promijeni jezik', 'Change language')); }
  };
  $('lang')?.addEventListener('click', () => {
    lang = lang === 'hr' ? 'en' : 'hr';
    try { localStorage.setItem('kviztogo_lang', lang); } catch (_) {}
    setLanguage();
    if (document.body.dataset.flagsBank) refreshLanguage();
  });
  setLanguage();

  // Compare the whole name, never a substring. Recognising another actual
  // country always wins over typo tolerance (Niger/Nigeria, Slovakia/Slovenia).
  const norm = s => String(s ?? '').toLocaleLowerCase('hr').replaceAll('đ','d').normalize('NFKD').replace(/\p{M}/gu,'').replace(/&/g,' and ').replace(/[^a-z0-9]/g,'');
  function edit(a,b) {
    const d = Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){let prev=d[0];d[0]=i;
      for(let j=1;j<=b.length;j++){const old=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=old;}}
    return d[b.length];
  }
  // Same length-based tolerance as the standard KvizToGo manual entry engine.
  function allowedTyposByLength(len){if(len<=4)return 0;if(len<=7)return 1;if(len<=11)return 2;return 3;}
  function judge(raw, current, bank) {
    const value=norm(raw);if(!value)return {correct:false,exact:false};
    const exact=bank.filter(q=>q.answers.some(a=>norm(a)===value));
    if(exact.length)return {correct:exact.length===1&&exact[0].code===current.code,exact:exact.length===1&&exact[0].code===current.code};
    let best=Infinity, matches=[];
    for(const q of bank){
      let score=Infinity;
      for(const a of q.answers){const s=norm(a),len=Math.max(s.length,value.length);
        const allowed=allowedTyposByLength(len);
        const words=t=>String(t).trim().split(/\s+/).filter(Boolean).length;
        if(!allowed||len<5||words(raw)>words(a)+1)continue;
        if(Math.abs(s.length-value.length)>allowed)continue;
        const n=edit(value,s);if(n<=allowed)score=Math.min(score,n);
      }
      if(score<best){best=score;matches=[q.code];}
      else if(Number.isFinite(score)&&score===best)matches.push(q.code);
    }
    return {correct:matches.length===1&&matches[0]===current.code,exact:false};
  }
  function shuffle(items,random=Math.random) {
    const copy=[...items];
    for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
    return copy;
  }
  // Export only pure functions for automated tests; UI still has no external dependency.
  if(typeof module!=='undefined'&&module.exports)module.exports={norm,judge,shuffle,allowedTyposByLength};
  if(!document.body.dataset.flagsBank)return;

  const svgNS='http://www.w3.org/2000/svg';
  const svg=(tag,attrs={})=>{const node=document.createElementNS(svgNS,tag);for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));return node;};
  let bank=[],world=[],pathByCode=new Map(),queue=[],preparedQueue=null,index=0,correct=0,wrong=0,skipped=0,locked=true,loading=false,complete=false,summaryShown=false,zoomed=false,initialized=false;
  let tracker=null,elapsedMs=0,activeSince=null,questionSince=null,questionMs=0,started=false,request=0,lastResult=null;
  const country=()=>queue[index];
  const name=q=>lang==='en'?q.nameEn:q.name;
  const capital=q=>lang==='en'?q.capitalEn:q.capital;
  const question=()=>tx('Zastava koje države je na slici?','Which country’s flag is in the picture?');
  function getSeconds(){return Math.floor((elapsedMs+(activeSince===null?0:performance.now()-activeSince))/1000);}

  function resumeClock(){if(!started||complete||activeSince!==null||!document.hasFocus()||document.visibilityState!=='visible')return;activeSince=performance.now();if(!locked)questionSince=activeSince;}
  function pauseClock(){const now=performance.now();if(activeSince!==null){elapsedMs+=Math.max(0,now-activeSince);activeSince=null;}if(questionSince!==null){questionMs+=Math.max(0,now-questionSince);questionSince=null;}}
  function questionDuration(){return (questionMs+(questionSince===null?0:performance.now()-questionSince))/1000;}
  const flagURL=q=>'zastave-assets/zastave/'+q.code+'.svg';
  const imgCache=new Map(), PRELOAD_AHEAD=5, MAX_FLAG_ATTEMPTS=3;
  // Warm a small rolling window rather than downloading the whole bank.
  // Use the same loaded image element on screen, avoiding a second request.
  function preload(q,priority='low') {
    if(!q)return Promise.resolve(null);
    const cached=imgCache.get(q.code);
    if(cached){if(priority==='high'){cached.priority='high';if(cached.img)cached.img.fetchPriority='high';}return cached.promise;}
    const entry={priority,img:null,promise:null};
    entry.promise=(async()=>{
      for(let attempt=0;attempt<MAX_FLAG_ATTEMPTS;attempt++){
        if(attempt)await new Promise(resolve=>setTimeout(resolve,250*attempt));
        try{
          return await new Promise((resolve,reject)=>{
            const img=new Image();entry.img=img;img.decoding='async';img.fetchPriority=entry.priority;
            const timeout=setTimeout(()=>{finish(new Error('flag timeout '+q.code));img.removeAttribute('src');},10000);
            function finish(err){clearTimeout(timeout);img.onload=img.onerror=null;if(err)reject(err);else resolve(img);}
            img.onload=()=>finish();
            img.onerror=()=>finish(new Error('flag '+q.code));
            // On retry bypass any cached transient error; normal loads use the cache.
            img.src=flagURL(q)+(attempt?'?retry='+Date.now()+'-'+attempt:'');
          });
        }catch(err){if(attempt===MAX_FLAG_ATTEMPTS-1)throw err;}
      }
    })().catch(err=>{if(imgCache.get(q.code)===entry)imgCache.delete(q.code);throw err;});
    imgCache.set(q.code,entry);return entry.promise;
  }
  function warmWindow(items,position){
    const upcoming=items.slice(position,position+PRELOAD_AHEAD+1),keep=new Set(upcoming.map(q=>q.code));
    for(const code of imgCache.keys())if(!keep.has(code))imgCache.delete(code);
    upcoming.forEach((q,i)=>{void preload(q,i===0?'high':'low').catch(()=>{});});
  }
  function zoomView(q){
    const [x,y]=q.point,b=q.bounds,w=b[2]-b[0],h=b[3]-b[1];
    const span=Math.max(.42,Math.min(580,Math.max(w,h*2)*1.35));
    const vw=w>700?85:span,vh=vw/2,cx=w>700?x:(b[0]+b[2])/2,cy=w>700?y:(b[1]+b[3])/2;
    const left=Math.max(0,Math.min(1000-vw,Math.min(Math.max(cx-vw/2,x-vw*.9),x-vw*.1)));
    const top=Math.max(0,Math.min(500-vh,Math.min(Math.max(cy-vh/2,y-vh*.9),y-vh*.1)));
    return [left,top,vw,vh];
  }
  function drawMap(q){
    const [x,y]=q.point;const bounds=q.bounds;const w=bounds[2]-bounds[0],h=bounds[3]-bounds[1];
    const map=$('map'),highlight=$('highlight'),marker=$('capital-marker');
    highlight.replaceChildren(...(pathByCode.get(q.code.toUpperCase())||[]).map(d=>svg('path',{d,class:'selected','fill-rule':'evenodd'})));
    const view=zoomed?zoomView(q):[0,0,1000,500];
    map.setAttribute('viewBox',view.join(' '));
    const scale=view[2]/1000,r=4.8*scale,font=26*scale;
    // Put the text on the side where it fits. A halo makes tiny countries visible.
    const right=x-view[0]<view[2]*.59,dy=y-view[1]<view[3]*.19?font*1.05:-font*.45;
    const label=svg('text',{x:x+(right?1:-1)*r*2.8,y:y+dy,'text-anchor':right?'start':'end','font-size':font,'stroke-width':3.2*scale,class:'map-label'});
    label.textContent=q.sameNameCapital?tx('Isto ime','Same name'):capital(q);
    marker.replaceChildren(svg('circle',{cx:x,cy:y,r:r*2,'stroke-width':1.5*scale,class:'capital-pulse'}),svg('circle',{cx:x,cy:y,r,'stroke-width':1.2*scale,class:'capital-dot'}),label);
    $('capital').textContent=q.sameNameCapital?tx('Glavni grad ima isto ime','The capital has the same name'):(q.code==='nr'?tx('Upravno sjedište: ','Administrative seat: '):['ps','il'].includes(q.code)?tx('Proglašeni glavni grad: ','Declared capital: '):tx('Glavni grad: ','Capital: '))+capital(q);
    const small=!zoomed&&w<8&&h<5, detail=$('detail');
    detail.toggleAttribute('hidden',!small);
    if(small){
      const dv=zoomView(q),dr=dv[2]/1000*18;detail.setAttribute('viewBox',dv.join(' '));
      detail.classList.toggle('flags-inset-left',x>640);
      $('detail-highlight').replaceChildren(...(pathByCode.get(q.code.toUpperCase())||[]).map(d=>svg('path',{d,class:'selected','fill-rule':'evenodd'})),svg('circle',{cx:x,cy:y,r:dr,class:'capital-dot','stroke-width':dr/4}));
    }
    $('note').hidden=!(q.note&&lastResult);$('note').textContent=q.note?q.note[lang==='en'?1:0]:'';
    $('zoom').dataset.hr=zoomed?'Cijeli svijet':'Približi kartu';$('zoom').dataset.en=zoomed?'World map':'Zoom in';
    $('zoom').textContent=tx($('zoom').dataset.hr,$('zoom').dataset.en);
    $('zoom').setAttribute('aria-pressed',String(zoomed));
  }
  function renderFeedback(){
    if(!lastResult){$('feedback').textContent='';$('feedback').removeAttribute('data-result');return;}
    const {q,kind}=lastResult;
    $('feedback').dataset.result=kind;
    $('feedback').textContent=(kind==='correct'?tx('✓ Točno! ','✓ Correct! '):kind==='skip'?tx('Preskočeno. Točan odgovor: ','Skipped. Correct answer: '):tx('✗ Netočno. Točan odgovor: ','✗ Incorrect. Correct answer: '))+name(q);
  }
  function updateScore(){
    $('progress').textContent=tx('Zastava ','Flag ')+Math.min(index+1,queue.length)+' / '+queue.length;
    $('correct').textContent=correct;$('wrong').textContent=wrong;
    $('bar').style.width=(100*(correct+wrong+skipped)/queue.length)+'%';
  }
  function refreshLanguage(){
    $('answer').placeholder=tx('Naziv države','Country name');
    $('image').alt=tx('Zastava države koju treba prepoznati','Flag of the country to identify');
    $('map').setAttribute('aria-label',tx('Karta svijeta s označenom državom i glavnim gradom','World map highlighting the country and capital'));
    if(country()&&(!complete||!summaryShown)){$('question').textContent=question();drawMap(country());updateScore();renderFeedback();}
    if(complete&&summaryShown)showSummary();
    else if(!complete&&locked&&lastResult)$('next').textContent=tx(index===queue.length-1?'Završi kviz':'Sljedeća zastava',index===queue.length-1?'Finish quiz':'Next flag');
  }
  async function show(){
    const q=country(),token=++request;locked=true;loading=true;lastResult=null;zoomed=false;questionMs=0;questionSince=null;
    $('question').textContent=question();$('visuals').style.visibility='hidden';$('form').hidden=false;$('answer').value='';$('answer').disabled=true;$('check').disabled=true;$('skip').disabled=true;$('next').hidden=true;$('feedback').textContent=tx('Učitavam zastavu…','Loading flag…');$('feedback').removeAttribute('data-result');
    updateScore();warmWindow(queue,index);
    try{
      const loaded=await preload(q,'high'); if(token!==request)return;
      const previous=$('image');loaded.id=previous.id;loaded.alt=previous.alt;
      if(previous!==loaded)previous.replaceWith(loaded);drawMap(q);
      $('visuals').style.visibility='visible';
      locked=false;loading=false;$('answer').disabled=false;$('check').disabled=false;$('skip').disabled=false;renderFeedback();
      if(activeSince!==null)questionSince=performance.now();
      // A question is counted as viewed only when the image and map are ready.
      if(document.visibilityState==='visible')void tracker?.view(q.code);
    }catch(err){
      if(token!==request)return;
      loading=false;$('feedback').textContent=tx('Slika se nije učitala. Pokušaj ponovno.','Image failed to load. Try again.');$('skip').disabled=true;$('next').hidden=false;$('next').textContent=tx('Pokušaj ponovno','Try again');$('next').dataset.retry='yes';
      console.error(err);
    }
  }
  function addHistory(q,kind,given){
    const row=document.createElement('li'),image=document.createElement('img'),text=document.createElement('span'),title=document.createElement('strong'),subtitle=document.createElement('small');
    image.src=flagURL(q);image.alt='';image.loading='lazy';title.textContent=(kind==='correct'?'✓ ':kind==='skip'?'— ':'✗ ')+name(q);title.style.color=kind==='correct'?'#7decaa':kind==='wrong'?'#ffaeb0':'#ffd479';
    subtitle.textContent=(given?tx('Tvoj odgovor: ','Your answer: ')+given+' · ':'')+capital(q);
    text.append(title,subtitle);row.append(image,text);$('history-list').prepend(row);$('history').hidden=false;
  }
  function submit(skip=false){
    if(loading||complete||(!skip&&locked))return;
    if(locked&&$('next').dataset.retry!=='yes')return;
    const q=country(),given=skip?'':$('answer').value.trim();if(!skip&&!norm(given)){return;}
    const answer=skip?{correct:false,exact:false}:judge(given,q,bank),kind=skip?'skip':answer.correct?'correct':'wrong';
    delete $('next').dataset.retry;
    const seconds=questionDuration();questionSince=null;locked=true;
    if(skip)skipped++;else if(answer.correct)correct++;else wrong++;
    lastResult={q,kind};renderFeedback();drawMap(q);updateScore();addHistory(q,kind,given);
    $('answer').disabled=true;$('check').disabled=true;$('skip').disabled=true;$('next').hidden=false;$('next').textContent=tx(index===queue.length-1?'Završi kviz':'Sljedeća zastava',index===queue.length-1?'Finish quiz':'Next flag');
    // The country/flag id is unique per question; the fixed prompt does not collapse statistics.
    void tracker?.answer({id:q.code,question:question()+' ('+q.name+')',chosen:given,expected:q.name,correct:answer.correct,exact:answer.exact,skipped:skip,reason:answer.correct?(answer.exact?'exact':'typo'):kind,language:lang,answerSeconds:seconds});
    if(index===queue.length-1)finish(true);
    // On touch devices don't programmatically open the keyboard for the next question.
    $('next').focus({preventScroll:true});
  }
  function showSummary(){
    summaryShown=true;
    $('question').textContent=tx('Završio si kviz!','Quiz complete!');
    $('visuals').hidden=true;$('form').hidden=true;$('skip').hidden=true;$('next').hidden=false;$('next').textContent=tx('Igraj ponovno','Play again');
    $('feedback').textContent=tx('Rezultat: ','Result: ')+correct+' / '+queue.length+' · '+tx('Preskočeno: ','Skipped: ')+skipped;
    $('feedback').removeAttribute('data-result');
  }
  function finish(done){
    if(!started)return;
    pauseClock();complete=done;started=false;
    void tracker?.finish(done,Math.floor(elapsedMs/1000));
    void window.KvizSpecialTracking?.flush();
  }
  function restart(){
    if(!initialized)return;
    finish(false);
    queue=preparedQueue||shuffle(bank);preparedQueue=null;index=correct=wrong=skipped=0;complete=false;summaryShown=false;started=true;elapsedMs=questionMs=0;questionSince=activeSince=null;tracker=window.KvizSpecialTracking?.create({mode:'zastave',topic:'Zastave država'});
    $('start').hidden=true;$('game').hidden=false;$('visuals').hidden=false;$('form').hidden=false;$('skip').hidden=false;$('history-list').replaceChildren();$('history').hidden=true;
    $('next').hidden=true;delete $('next').dataset.retry;resumeClock();void show();
  }
  $('begin').addEventListener('click',restart);
  $('reset').addEventListener('click',()=>{if(!started||correct+wrong+skipped===0||window.confirm(tx('Započeti novi kviz?','Start a new quiz?')))restart();});
  $('zoom').addEventListener('click',()=>{if(!country()||loading)return;zoomed=!zoomed;drawMap(country());});
  $('form').addEventListener('submit',e=>{e.preventDefault();submit(false);});
  $('skip').addEventListener('click',()=>submit(true));
  $('next').addEventListener('click',()=>{if($('next').dataset.retry==='yes'){delete $('next').dataset.retry;void show();return;}if(!locked)return;if(complete){if(summaryShown)restart();else showSummary();return;}index++;void show();});
  $('answer').addEventListener('input',()=>tracker?.interact());
  window.addEventListener('focus',resumeClock);window.addEventListener('blur',()=>{pauseClock();if(started)void tracker?.checkpoint(getSeconds());});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){resumeClock();if(started&&!loading&&(!locked||lastResult)&&country())void tracker?.view(country().code,{start:false});}else{pauseClock();if(started)void tracker?.checkpoint(getSeconds());}});
  window.addEventListener('pagehide',event=>{if(event.persisted){pauseClock();if(started)void tracker?.checkpoint(getSeconds());}else finish(false);});
  window.addEventListener('pageshow',resumeClock);
  setInterval(()=>{if(started){ if(getSeconds()%15===0)void tracker?.checkpoint(getSeconds());}},1000);
  async function load(){
    try{
      const response=await fetch(document.body.dataset.flagsBank);if(!response.ok)throw Error('HTTP '+response.status);
      const data=await response.json();bank=data.countries;world=data.world;
      if(!Array.isArray(bank)||bank.length!==195||new Set(bank.map(q=>q.code)).size!==195||!Array.isArray(world)||!bank.every(q=>/^[a-z]{2}$/.test(q.code)&&q.name&&q.capital&&q.answers?.length&&q.point?.length===2))throw Error('Neispravni podaci');
      for(const [code,d] of world){const path=svg('path',{d,class:'land','fill-rule':'evenodd'});$('land').append(path);$('detail-land').append(path.cloneNode(true));if(code){if(!pathByCode.has(code))pathByCode.set(code,[]);pathByCode.get(code).push(d);}}
      if(!bank.every(q=>pathByCode.has(q.code.toUpperCase())))throw Error('Nedostaje teritorij');
      preparedQueue=shuffle(bank);warmWindow(preparedQueue,0);
      initialized=true;$('begin').disabled=false;$('load').hidden=true;refreshLanguage();
    }catch(error){$('load').textContent=tx('Podaci se nisu učitali. Osvježi stranicu.','Data could not be loaded. Reload the page.');console.error(error);}
  }
  refreshLanguage();void load();
})();
