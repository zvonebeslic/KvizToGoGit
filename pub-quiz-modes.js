
"use strict";
let hostReviewRound=null;
let soloAt=0,soloAnswers={},soloDone=new Set(),soloTotals={},soloStarted=false;
let soloPlayback=null,soloPlaybackTimer=null;

/* Solo song slides: one countdown, one playback, repeat until navigation. */
let soloSong=null,soloSongAudio=null,soloSongUnlocked=false;
function soloSongElement(){
 if(!soloSongAudio){
  soloSongAudio=document.createElement("audio");
  soloSongAudio.preload="auto";soloSongAudio.hidden=true;
  soloSongAudio.setAttribute("aria-hidden","true");
  document.body.append(soloSongAudio);
 }
 return soloSongAudio;
}
function unlockSoloSong(){
 if(soloSong||soloSongUnlocked)return;
 const audio=soloSongElement();
 // A short silent PCM clip primes the same element during a real user gesture.
 const buffer=new ArrayBuffer(844),v=new DataView(buffer);
 const word=(offset,value)=>{for(let i=0;i<value.length;i++)v.setUint8(offset+i,value.charCodeAt(i));};
 word(0,"RIFF");v.setUint32(4,836,true);word(8,"WAVE");word(12,"fmt ");
 v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);
 word(36,"data");v.setUint32(40,800,true);new Uint8Array(buffer,44).fill(128);
 const url=URL.createObjectURL(new Blob([buffer],{type:"audio/wav"}));
 audio.src=url;
 const cleanup=()=>{URL.revokeObjectURL(url);if(!soloSong&&audio.getAttribute("src")===url){audio.removeAttribute("src");audio.load();}};
 audio.play().then(()=>{soloSongUnlocked=true;}).catch(()=>{}).finally(cleanup);
}
function stopSoloSong(){
 const s=soloSong;soloSong=null;
 if(!s)return;
 clearTimeout(s.timer);
 for(const [event,handler] of s.listeners)s.audio.removeEventListener(event,handler);
 s.audio.pause();s.audio.removeAttribute("src");s.audio.load();
 if(s.url)URL.revokeObjectURL(s.url);
 s.panel.remove();
}
function soloSongActive(s){
 return soloSong===s&&currentView==="solo"&&!soloPlayback&&soloAt===s.index;
}
function soloSongStatus(s,message,count="",action=null){
 if(!soloSongActive(s))return;
 s.label.textContent=message;s.count.textContent=count;
 s.button.hidden=!action;s.button.onclick=action;
}
function soloSongError(s,message){
 if(!soloSongActive(s))return;
 clearTimeout(s.timer);s.timer=null;s.phase="error";
 soloSongStatus(s,message);
}
async function soloSongPlay(s){
 if(!soloSongActive(s))return;
 clearTimeout(s.timer);s.timer=null;s.phase="starting";
 soloSongStatus(s,"Pokrećem pjesmu…");
 try{
  await s.audio.play();
  if(!soloSongActive(s))return;
  soloSongUnlocked=true;s.phase="playing";soloSongStatus(s,"♪ Pjesma se reproducira");
 }catch(error){
  if(!soloSongActive(s))return;
  if(error.name==="NotAllowedError"){
   s.phase="blocked";
   soloSongStatus(s,"Preglednik traži dopuštenje za zvuk.","",()=>soloSongPlay(s));
  }else soloSongError(s,"Pjesmu nije moguće reproducirati.");
 }
}
function soloSongCountdown(s){
 if(!soloSongActive(s))return;
 clearTimeout(s.timer);s.audio.pause();
 try{s.audio.currentTime=0;}catch{}
 s.phase="countdown";
 const deadline=performance.now()+5000;
 const tick=()=>{
  if(!soloSongActive(s)||s.phase!=="countdown")return;
  const remaining=Math.ceil((deadline-performance.now())/1000);
  if(remaining<=0){soloSongPlay(s);return;}
  soloSongStatus(s,"Pjesma počinje za",String(remaining));
  s.timer=setTimeout(tick,Math.max(10,deadline-performance.now()-(remaining-1)*1000));
 };
 tick();
}
async function startSoloSong(sl,q){
 stopSoloSong();
 const host=$("soloPreview").querySelector(".screen-media");
 if(!host)return;
 const panel=document.createElement("div");panel.className="solo-song-panel";
 panel.innerHTML='<span class="solo-song-count" aria-hidden="true"></span><span class="solo-song-label" role="status" aria-live="polite">Učitavam pjesmu…</span><button type="button" class="success" hidden>▶ Omogući zvuk</button>';
 host.append(panel);
 const audio=soloSongElement(),s={index:soloAt,audio,panel,label:panel.querySelector(".solo-song-label"),count:panel.querySelector(".solo-song-count"),button:panel.querySelector("button"),timer:null,url:"",listeners:[],phase:"loading"};
 soloSong=s;
 const on=(event,handler)=>{audio.addEventListener(event,handler);s.listeners.push([event,handler]);};
 const ready=()=>{if(soloSongActive(s)&&s.phase==="loading")soloSongCountdown(s);};
 on("canplay",ready);
 on("ended",()=>{if(soloSongActive(s)&&["playing","starting"].includes(s.phase))soloSongCountdown(s);});
 on("error",()=>soloSongError(s,"Glazbeni isječak nije moguće učitati."));
 try{
  let src="";
  if(q.mediaId){
   const asset=await storeGet("assets",q.mediaId);
   if(!soloSongActive(s))return;
   if(!asset?.blob||!/^(audio|video)\//.test(asset.type||asset.blob.type||""))throw Error("Glazbeni prilog nije dostupan.");
   s.url=URL.createObjectURL(asset.blob);src=s.url;
  }else if(songSourceType(q)!=="youtube")src=safeUrl(q.mediaUrl);
  if(!soloSongActive(s))return;
  if(!src)throw Error("Izravna poveznica na glazbeni isječak nije dostupna.");
  audio.pause();audio.loop=false;audio.muted=false;audio.src=src;audio.load();
  if(audio.readyState>=3)ready();
 }catch(error){soloSongError(s,error.message||"Glazbeni isječak nije dostupan.");}
}

const soloNorm=value=>String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/đ/g,"dj").replace(/ı/g,"i").replace(/[^\p{L}\p{N}]+/gu," ").trim();
function soloMatches(value,expected,ignoreParenthesis=false){
 const v=soloNorm(value);if(!v)return false;
 const e=String(expected??"");const base=e.replace(/\s*\([^)]*\)/g,"").trim();
 const aliases=[e,base,...(!ignoreParenthesis?[...e.matchAll(/\(([^)]+)\)/g)].map(m=>m[1]):[])];
 return aliases.some(a=>soloNorm(a)===v&&soloNorm(a)!=="");
}
function soloNumber(v){const s=String(v??"").trim().replace(/\s/g,"").replace(/\.(?=\d{3}(?:\D|$))/g,"").replace(",",".");return /^-?\d+(?:\.\d+)?$/.test(s)?Number(s):NaN;}
function soloAutoGrade(r,s,i,q,a={}){
 const code=ROUNDS[r].sections[s].code,max=pointsFor(r,s,i),v=a.values||[];
 let points=0;
 if(code==="abc")points=v[0]===q.correct?max:0;
 else if(code==="vjerovali")points=soloMatches(v[0],q.truth)?max:0;
 else if(code==="pjevaj")points=Number(soloMatches(v[0],q.answer))+Number(soloMatches(v[1],q.answer2));
 else if(code==="nabroji"){
  const remaining=(q.five||[]).filter(Boolean).slice();
  for(const input of v){const idx=remaining.findIndex(x=>soloMatches(input,x));if(idx>=0){points++;remaining.splice(idx,1);}}
 }else if(code==="procjena"){
  const n=soloNumber(v[0]),min=soloNumber(q.min),maxN=soloNumber(q.max);
  const exact=soloNumber(String(q.answer||"").replace(/\s+godina$/i,""));
  points=Number.isFinite(n)&&((Number.isFinite(min)&&Number.isFinite(maxN))?(n>=min&&n<=maxN):n===exact)?max:0;
 }else if(code==="kocka"){
  if(String(v[0]||"").trim())points=soloMatches(v[0],q.answer)?(a.risk?2:1):(a.risk?-1:0);
 }else points=soloMatches(v[0],q.answer,code==="povezano")?max:0;
 return points;
}
function soloManualChoices(r,s,i,q,a={}){
 const code=ROUNDS[r].sections[s].code,v=a.values||[];
 if(code==="pjevaj")return [0,1].filter(j=>soloNorm(v[j])&&!soloMatches(v[j],j===0?q.answer:q.answer2));
 if(code==="nabroji"){
  const remaining=(q.five||[]).filter(Boolean).slice(),used=new Set(),choices=[];
  for(let j=0;j<5;j++){
   const norm=soloNorm(v[j]);if(!norm||used.has(norm))continue;used.add(norm);
   const idx=remaining.findIndex(x=>soloMatches(v[j],x));
   if(idx>=0)remaining.splice(idx,1);else choices.push(j);
  }
  return choices;
 }
 const max=code==="kocka"&&!a.risk?1:pointsFor(r,s,i);
 return String(v[0]||"").trim()&&soloAutoGrade(r,s,i,q,a)<max?[0]:[];
}
function soloGrade(r,s,i,q,a={}){
 const auto=soloAutoGrade(r,s,i,q,a),code=ROUNDS[r].sections[s].code;
 const accepted=soloManualChoices(r,s,i,q,a).filter(j=>a.manual?.[j]).length;
 if(!accepted)return auto;
 if(code==="pjevaj"||code==="nabroji")return Math.min(pointsFor(r,s,i),auto+accepted);
 return code==="kocka"?(a.risk?2:1):pointsFor(r,s,i);
}
function soloManualMarkup(x){
 if(!x.choices.length)return "";
 return '<div class="solo-manual"><p>Mislite da je odgovor trebalo priznati? Kliknite i potvrdite kao točno.</p>'+x.choices.map(j=>{
 const active=!!x.manual[j],label=x.multi?" · "+esc(x.values[j]):"";
 return '<button type="button" class="solo-manual-btn'+(active?' accepted':'')+'" data-solo-manual="'+esc(x.key)+'" data-part="'+j+'" aria-pressed="'+active+'">'+(active?'✓ Priznato kao točno · Poništi':'Potvrdi kao točno')+label+'</button>';
 }).join("")+'</div>';
}
function soloExpected(r,s,i,q){
 const code=ROUNDS[r].sections[s].code;
 return createAnswer(r,s,i,q)+(code==="procjena"&&estimateAcceptedRange(q)?" "+estimateAcceptedRange(q):"");
}
function soloGiven(r,s,i,a,q){
 const code=ROUNDS[r].sections[s].code,v=a?.values||[];
 if(code==="abc")return v[0]?v[0]+") "+(q.options?.[["A","B","C"].indexOf(v[0])]||""):"Bez odgovora";
 const answer=v.filter(x=>String(x).trim()).join(" · ")||"Bez odgovora";
 return answer+(code==="kocka"&&a?.risk?" (zaokruženo)":"");
}
function soloRoundRows(r){
 return ROUNDS[r].sections.flatMap((s,si)=>s.count?Array.from({length:s.count},(_,i)=>{
  const q=itemAt(r,si,i),a=soloAnswers[keyOf(r,si,i)]||{};
  const choices=soloManualChoices(r,si,i,q,a),manual=a.manual||{};
  return {key:keyOf(r,si,i),label:rubricDisplayName(s.name)+" · "+labelItem(r,si,i),given:soloGiven(r,si,i,a,q),expected:soloExpected(r,si,i,q),score:soloGrade(r,si,i,q,a),max:pointsFor(r,si,i),choices,manual,values:a.values||[],multi:["pjevaj","nabroji"].includes(s.code),accepted:choices.some(j=>manual[j])};
 }):[]);
}
function soloInputMarkup(slide,q,a){
 const code=ROUNDS[slide.r].sections[slide.s].code;
 const field=(i,label)=>'<label>'+esc(label)+'<input data-solo-value="'+i+'" autocomplete="off" maxlength="300" value="'+esc(a.values?.[i]||"")+'" placeholder="Upiši odgovor"></label>';
 const choice=(options)=>'<label>Tvoj odgovor<select data-solo-value="0"><option value="">Odaberi odgovor</option>'+options.map(([val,label])=>'<option value="'+esc(val)+'"'+(a.values?.[0]===val?' selected':'')+'>'+esc(label)+'</option>').join("")+'</select></label>';
 if(code==="abc"){
  const imageOptions=!!q.optionMediaIds?.some(Boolean)||!!q.optionImages?.some(Boolean);
  return choice((q.options||[]).map((x,i)=>[["A","B","C"][i],["A","B","C"][i]+")"+(imageOptions?"":" "+x)]));
 }
 if(code==="vjerovali")return choice([["Točno","Točno"],["Netočno","Netočno"]]);
 if(code==="pjevaj")return field(0,"1a. Izvođač")+field(1,"1b. Pjesma");
 if(code==="nabroji")return Array.from({length:5},(_,i)=>field(i,"Odgovor "+(i+1))).join("");
 if(code==="kocka")return field(0,"Tvoj odgovor")+'<label class="solo-risk"><input type="checkbox" id="soloRisk"'+(a.risk?' checked':'')+'> Zaokruži odgovor (+2 ako je točan, −1 ako je netočan)</label>';
 return field(0,code==="procjena"?"Tvoja brojčana procjena":"Tvoj odgovor");
}

function soloQuestionIndices(r){
 return SLIDES.map((sl,index)=>({sl,index})).filter(x=>x.sl.kind==="question"&&x.sl.r===r).map(x=>x.index);
}
function soloRoundTotal(r){return soloRoundRows(r).reduce((sum,row)=>sum+row.score,0);}
function soloPlaybackRow(){
 const p=soloPlayback;if(!p)return null;
 const sl=SLIDES[p.indices[p.cursor]];if(!sl)return null;
 return soloRoundRows(sl.r).find(row=>row.key===keyOf(sl.r,sl.s,sl.i));
}
function soloReviewVerdict(row,sl){
 const code=ROUNDS[sl.r].sections[sl.s].code;
 const q=itemAt(sl.r,sl.s,sl.i);
 const full=code==="kocka"&&!soloAnswers[row.key]?.risk?1:row.max;
 if(row.score>0&&row.score<full)return {label:"Djelomično točno",cls:"solo-playback-partial"};
 if(row.score<=0)return {label:row.given==="Bez odgovora"?"Bez odgovora":"Netočno",cls:"solo-playback-negative"};
 const approximate=!["abc","vjerovali","pjevaj","nabroji","procjena"].includes(code)&&String(row.values[0]||"").trim().toLowerCase()!==String(q.answer||"").trim().toLowerCase();
 return {label:row.accepted||approximate?"Prihvaćeno (≈)":"Točno",cls:"solo-playback-positive"};
}
function stopSoloPlayback(){
 clearTimeout(soloPlaybackTimer);soloPlaybackTimer=null;soloPlayback=null;
}
function soloPlaybackSchedule(fn,ms){
 clearTimeout(soloPlaybackTimer);soloPlaybackTimer=null;
 const p=soloPlayback;if(!p)return;
 p.pending=fn;p.delay=ms;
 if(p.paused)return;
 soloPlaybackTimer=setTimeout(()=>{
  if(soloPlayback!==p||currentView!=="solo"||p.paused)return;
  soloPlaybackTimer=null;p.pending=null;fn();
 },ms);
}
function soloPlaybackControls(){
 if(!soloPlayback)return;
 $("soloPrev").hidden=false;$("soloNext").hidden=false;
 $("soloReviewPrev").hidden=false;
 $("soloReviewPrev").disabled=soloPlayback.cursor===0;
 $("soloPrev").disabled=false;
 $("soloPrev").textContent=soloPlayback.paused?"Nastavi ▶":"Pauziraj ⏸";
 $("soloNext").textContent="Sljedeće →";
 $("soloNext").disabled=soloPlayback.phase!=="hold";
}
function soloTogglePlayback(){
 const p=soloPlayback;if(!p)return;
 p.paused=!p.paused;
 clearTimeout(soloPlaybackTimer);soloPlaybackTimer=null;
 if(!p.paused&&p.pending)soloPlaybackSchedule(p.pending,p.delay);
 soloPlaybackControls();
}
function soloPlaybackFeedback(){
 const p=soloPlayback,row=soloPlaybackRow();if(!p||!row)return;
 const sl=SLIDES[p.indices[p.cursor]],v=soloReviewVerdict(row,sl);
 $("soloTypedAnswer").textContent=row.given;
 $("soloTypedAnswer").className=v.cls;
 $("soloPlaybackStatus").className=v.cls;
 $("soloPlaybackStatus").textContent=v.label+" · "+row.score+" / "+row.max+" b";
 $("soloPlaybackManual").innerHTML=soloManualMarkup(row);
 p.scores[row.key]=row.score;
 p.phase="hold";soloPlaybackControls();
}
function soloPlaybackPrevious(){
 const p=soloPlayback;if(!p||p.cursor<=0)return;
 clearTimeout(soloPlaybackTimer);soloPlaybackTimer=null;p.pending=null;
 // Returning to an answer pauses auto-advance so the player can read it.
 p.paused=true;p.cursor--;soloPlaybackShow();
}
function soloPlaybackNext(){
 const p=soloPlayback;if(!p)return;
 if(p.phase!=="hold")return;
 clearTimeout(soloPlaybackTimer);soloPlaybackTimer=null;p.pending=null;
 p.cursor++;
 if(p.cursor>=p.indices.length){
  const r=p.round;
  soloTotals[r]=Object.values(p.scores).reduce((a,b)=>a+b,0);
  soloDone.add(r);stopSoloPlayback();renderSolo();return;
 }
 soloPlaybackShow();
}
function soloPlaybackShow(){
 const p=soloPlayback;if(!p)return;
 const index=p.indices[p.cursor],sl=SLIDES[index];if(!sl)return;
 if(sl.kind==="connectionHint"){
  slideIndex=index;revealed=true;showBoard=false;
  $("soloProgress").textContent="1. krug · Objašnjenje poveznice";
  $("soloDisplay").hidden=false;$("soloReview").hidden=true;$("soloAnswerSlot").hidden=true;
  $("soloAnswer").hidden=true;$("soloMediaNotice").hidden=true;$("soloPlaybackAnswer").hidden=true;
  renderSharedSlide($("soloPreview"),sharedSlide(index),{localMedia:true,mediaKind:"solo"});
  revealed=false;p.phase="hold";soloPlaybackControls();soloPlaybackSchedule(soloPlaybackNext,4500);return;
 }
 const row=soloPlaybackRow();if(!row)return;
 p.phase="typing";
 slideIndex=index;revealed=true;showBoard=false;
 const hintCount=SLIDES[p.indices[0]]?.kind==="connectionHint"?1:0;
 $("soloProgress").textContent=(p.round+1)+". krug · Pregled odgovora "+(p.cursor+1-hintCount)+"/"+(p.indices.length-hintCount);
 $("soloDisplay").hidden=false;$("soloReview").hidden=true;$("soloAnswerSlot").hidden=false;
 $("soloAnswerSlot").classList.remove("is-empty");
 $("soloAnswer").hidden=true;$("soloMediaNotice").hidden=true;$("soloPlaybackAnswer").hidden=false;
 $("soloAnswerSlot").scrollTop=0;
 const data=sharedSlide(index);
 // Presenter image enlargement must not affect the original solo image size.
 if(data.slideType==="question"&&data.sectionCode!=="abc")data.mediaScale=100;
 renderSharedSlide($("soloPreview"),data,{localMedia:true,mediaKind:"solo"});
 revealed=false;
 $("soloPlaybackAnswer").innerHTML='<div class="solo-playback-label">Tvoj odgovor</div><div class="solo-playback-line"><span id="soloTypedAnswer"></span><span id="soloPlaybackStatus" role="status"></span></div><div id="soloPlaybackManual"></div>';
 soloPlaybackControls();
 const chars=Array.from(row.given);
 let n=0;
 const step=()=>{
  if(soloPlayback!==p)return;
  const batch=Math.max(1,Math.ceil(chars.length/55));
  n=Math.min(chars.length,n+batch);
  $("soloTypedAnswer").textContent=chars.slice(0,n).join("");
  if(n<chars.length)soloPlaybackSchedule(step,26);
  else{
   soloPlaybackFeedback();
   soloPlaybackSchedule(soloPlaybackNext,row.choices.length?4300:2600);
  }
 };
 if(p.paused){
  soloPlaybackFeedback();
  soloPlaybackSchedule(soloPlaybackNext,row.choices.length?4300:2600);
 }else soloPlaybackSchedule(step,900);
}
function startSoloPlayback(r){
 stopSoloSong();stopSoloPlayback();
 soloDone.add(r); // Lock all answers as soon as review begins.
 soloPlayback={round:r,indices:[...(r===0&&connectionHintText()?[CONNECTION_HINT_INDEX]:[]),...soloQuestionIndices(r)],cursor:0,paused:false,pending:null,delay:0,phase:"typing",scores:{}};
 soloPlaybackShow();
}
function renderSoloRoundEnd(r){
 const root=$("soloReview"),done=Object.prototype.hasOwnProperty.call(soloTotals,r);
 root.classList.add("solo-round-end");
 const total=done?soloRoundTotal(r):0;
 if(done)soloTotals[r]=total;
 root.innerHTML='<span class="eyebrow">'+(r+1)+'. KRUG</span><h2>Prikaži mi odgovore</h2>'+
  (done?'<div class="solo-round-score">'+total+' / '+roundMax(r)+'</div><p>Osvojeni bodovi u '+(r+1)+'. krugu</p><p class="muted">Ukupno: '+Object.values(soloTotals).reduce((a,b)=>a+b,0)+' / '+ROUNDS.slice(0,r+1).reduce((sum,_,i)=>sum+roundMax(i),0)+'</p>':'<p>Pogledaj sva pitanja s točnim odgovorima i provjeri svoje odgovore.</p>')+
  '<button id="soloPlayReview" type="button" class="success">'+(done?"Ponovno prikaži odgovore":"Prikaži odgovore")+'</button>'+
  (done?'<button id="soloContinueRound" type="button" class="primary">'+(r===2?"Završi kviz":"Započni "+(r===0?"drugi":"treći")+" krug")+'</button>':'');
 $("soloPrev").hidden=soloDone.has(r);$("soloNext").hidden=true;
}

function renderSolo(){
 stopSoloSong();
 if(soloPlayback){soloPlaybackShow();return;}
 const sl=SLIDES[soloAt];if(!sl)return;
 $("soloPlaybackAnswer").hidden=true;
 $("soloReviewPrev").hidden=true;
 $("soloReview").classList.remove("solo-round-end");
 $("soloPrev").hidden=false;$("soloNext").hidden=false;$("soloPrev").textContent="← Prethodno";
 slideIndex=soloAt;revealed=false;showBoard=false;
 $("soloTitle").textContent=project.title;
 $("soloProgress").textContent=sl.r===undefined?"Početak":(sl.r+1)+". krug";
 const isScore=sl.kind==="score",isQuestion=sl.kind==="question";
 $("soloDisplay").hidden=isScore;$("soloReview").hidden=!isScore;$("soloAnswer").hidden=!isQuestion;$("soloMediaNotice").hidden=true;
 $("soloAnswerSlot").hidden=isScore;$("soloAnswerSlot").classList.toggle("is-empty",!isQuestion);
 $("soloAnswerSlot").scrollTop=0;
 const min=sl.r===undefined||sl.r===0?0:SLIDES.findIndex(x=>x.kind==="round"&&x.r===sl.r);
 $("soloPrev").disabled=soloAt<=min||(isScore&&soloDone.has(sl.r))||sl.kind==="thanks";
 $("soloNext").disabled=false;
 $("soloNext").textContent=sl.kind==="thanks"?"Završi kviz":isScore?(soloDone.has(sl.r)?(sl.r===2?"Završi kviz":"Sljedeći krug →"):"Prikaži odgovore"):"Sljedeće →";
 if(isScore){
  releaseMedia("solo");mediaSeq.solo=(mediaSeq.solo||0)+1;
  renderSoloRoundEnd(sl.r);return;
 }
 const data=sharedSlide(soloAt);
 if(sl.kind==="welcome"){data.rules=["Kviz ima 3 kruga.","Upisuj odgovore ispod pitanja.","Na kraju svakog kruga možeš provjeriti sve odgovore i bodove."];data.ending="Sretno!";}
 // Presenter image enlargement must not affect the original solo image size.
 if(data.slideType==="question"&&data.sectionCode!=="abc")data.mediaScale=100;
 renderSharedSlide($("soloPreview"),data,{localMedia:true,mediaKind:"solo"});
 if(isQuestion){
  const q=itemAt(sl.r,sl.s,sl.i),code=ROUNDS[sl.r].sections[sl.s].code,a=soloAnswers[keyOf(sl.r,sl.s,sl.i)]||{};
  $("soloAnswer").innerHTML=soloInputMarkup(sl,q,a);
  if(data.musicAudio)startSoloSong(sl,q);
  const needsMedia=["pjevaj","stihovi","vizualni"].includes(code)||(/dodaj.*(slik|fotografij)|dodati.*(slik|fotografij)|učitaj.*(audio|isječak)/i.test(q.note||""));
  if(needsMedia&&!q.mediaId&&!q.mediaUrl&&!q.optionImages?.some(Boolean)&&!q.optionMediaIds?.some(Boolean)){
   $("soloMediaNotice").hidden=false;$("soloMediaNotice").textContent="Za ovo pitanje izvorni multimedijski prilog još nije dostupan. Možeš ga preskočiti.";
  }
 }else $("soloAnswer").replaceChildren();
}
function soloMove(delta){
 if(soloPlayback){if(delta<0)soloTogglePlayback();else soloPlaybackNext();return;}
 const sl=SLIDES[soloAt];
 if(delta>0&&sl.kind==="score"&&!Object.prototype.hasOwnProperty.call(soloTotals,sl.r)){startSoloPlayback(sl.r);return;}
 if(delta>0&&sl.kind==="score"&&sl.r===2){soloStarted=false;showView("home");return;}
 if(delta>0&&sl.kind==="thanks"){soloStarted=false;showView("home");return;}
 if(delta<0&&$("soloPrev").disabled)return;
 const active=document.activeElement;
 if(active&&$("soloAnswer").contains(active))active.blur();
 soloAt=Math.min(SLIDES.length-1,Math.max(0,soloAt+delta));
 if(SLIDES[soloAt]?.kind==="connectionHint")soloAt+=delta<0?-1:1;
 renderSolo();
 if(SLIDES[soloAt].kind==="score")$("soloReview").scrollTop=0;
}
function soloStoreInput(e){
 const sl=SLIDES[soloAt];if(sl.kind!=="question"||soloDone.has(sl.r))return;
 const a=soloAnswers[keyOf(sl.r,sl.s,sl.i)]??={values:[],risk:false};
 if(e.target.id==="soloRisk")a.risk=e.target.checked;
 else if(e.target.dataset.soloValue!==undefined)a.values[Number(e.target.dataset.soloValue)]=e.target.value;
}
function printAnswerRow(label,code){
 const choices=code==="abc"?["A","B","C"]:code==="vjerovali"?["Točno","Netočno"]:null;
 const answer=choices?'<div class="print-options">'+choices.map(choice=>'<span class="print-option">'+esc(choice)+'</span>').join("")+'</div>':
  '<div class="print-answer-space">'+(code==="kocka"?'<span class="print-risk">□</span>':'&nbsp;')+'</div>';
 return '<div class="print-row"><span class="print-number">'+esc(label)+'</span>'+answer+'<span class="print-points">&nbsp;</span></div>';
}
function printGameSet(r,s,rub){
 const cells=Array.from({length:rub.count},(_,i)=>{
  const points=scoreAllowed(r,s,i).at(-1);
  return '<div class="print-game-cell"><div class="print-game-label"><strong>'+(i%3+1)+'. pitanje</strong><span>'+String(points).replace(".",",")+' b.</span></div><div class="print-game-answer"><span>&nbsp;</span><span class="print-points">&nbsp;</span></div></div>';
 });
 return '<section class="print-game"><h2>'+esc(rubricDisplayName(rub.name))+'</h2>'+[0,1].map(row=>'<div class="print-series"><div class="print-series-label">'+(row+1)+'. serija</div><div class="print-game-grid">'+cells.slice(row*3,row*3+3).join("")+'</div></div>').join("")+'</section>';
}
function buildPubAnswerSheets(){
 return ROUNDS.map((round,r)=>{
  const regular=round.sections.map((rub,s)=>({rub,s})).filter(x=>x.rub.code!=="gameset");
  const game=round.sections.findIndex(rub=>rub.code==="gameset");
  return '<section class="print-round'+(game>=0?' print-round-final':'')+'"><header class="print-header"><h1>'+esc(project.title)+' · '+esc(round.name)+'</h1><div class="print-meta"><span>Ekipa: <i></i></span><span>Bodovi: <i></i> / '+roundMax(r)+'</span></div></header><div class="print-grid">'+regular.map(({rub,s})=>{
   const rows=Array.from({length:rub.count},(_,i)=>{
    const labels=rub.code==="pjevaj"?["1a","1b"]:rub.code==="nabroji"?["1a","1b","1c","1d","1e"]:[labelItem(r,s,i)];
    return labels.map(label=>printAnswerRow(label,rub.code)).join("");
   }).join("");
   return '<section class="print-rubric"><h2>'+esc(rubricDisplayName(rub.name))+'</h2><div class="print-rows">'+rows+'</div></section>';
  }).join("")+'</div>'+(game>=0?printGameSet(r,game,round.sections[game]):"")+'</section>';
 }).join("");
}
function printPubAnswerSheets(){
 let root=$("printPubSheets");if(!root){root=document.createElement("div");root.id="printPubSheets";document.body.append(root);}
 root.innerHTML=buildPubAnswerSheets();
 window.print();
}

// Track touch at the entire slide frame. Lock early to the horizontal axis
// so a rubric introduction behaves the same as a question.
function pubSwipeDirection(dx,dy){
 return Math.abs(dx)>=32&&Math.abs(dx)>Math.abs(dy)*1.18?(dx<0?1:-1):0;
}
function bindPubSwipe(root,canMove,move){
 if(!root)return;
 let start=null;
 const interactive=e=>e.target instanceof Element&&!!e.target.closest("button,a,input,select,textarea,label,video,audio,iframe,[contenteditable]");
 root.addEventListener("touchstart",e=>{
  if(e.touches.length!==1||interactive(e)){start=null;return;}
  const t=e.touches[0];start={id:t.identifier,x:t.clientX,y:t.clientY,axis:null};
 },{passive:true});
 root.addEventListener("touchmove",e=>{
  if(!start||e.touches.length!==1){start=null;return;}
  const t=e.touches[0];if(t.identifier!==start.id){start=null;return;}
  const dx=t.clientX-start.x,dy=t.clientY-start.y,ax=Math.abs(dx),ay=Math.abs(dy);
  if(!start.axis&&Math.max(ax,ay)>=10){
   if(ax>ay*1.18)start.axis="x";
   else if(ay>ax*1.18)start.axis="y";
  }
  if(start.axis==="x"&&e.cancelable)e.preventDefault();
 },{passive:false});
 root.addEventListener("touchcancel",()=>{start=null;},{passive:true});
 root.addEventListener("touchend",e=>{
  const gesture=start;start=null;
  if(!gesture||gesture.axis==="y"||!canMove()||e.touches.length)return;
  const t=[...e.changedTouches].find(t=>t.identifier===gesture.id);if(!t)return;
  const delta=pubSwipeDirection(t.clientX-gesture.x,t.clientY-gesture.y);
  if(delta){if(e.cancelable)e.preventDefault();move(delta);}
 },{passive:false});
}

function bindPubModes(){
 window.addEventListener("pagehide",stopSoloSong);
 bindPubSwipe($("previewPane").closest(".host-display"),()=>currentView==="host"&&!stageMode,delta=>changePosition(delta));
 bindPubSwipe($("soloDisplay"),()=>currentView==="solo"&&!stageMode&&!soloPlayback,delta=>soloMove(delta));
 $("soloStart").addEventListener("click",()=>{
  unlockSoloSong();
  if(!soloStarted||confirm("Započeti novu samostalnu igru?")){stopSoloPlayback();soloAt=0;soloAnswers={};soloDone=new Set();soloTotals={};soloStarted=true;}
  endPairing();if(channel){channel.close();channel=null;}showView("solo");
 });
 $("soloReview").addEventListener("click",e=>{
  const sl=SLIDES[soloAt];if(sl.kind!=="score")return;
  if(e.target.closest("#soloPlayReview"))startSoloPlayback(sl.r);
  else if(e.target.closest("#soloContinueRound")&&Object.prototype.hasOwnProperty.call(soloTotals,sl.r))soloMove(1);
 });
 $("soloPlaybackAnswer").addEventListener("click",e=>{
  const btn=e.target.closest("button[data-solo-manual]"),p=soloPlayback;
  if(!btn||!p||p.phase!=="hold")return;
  const row=soloPlaybackRow(),part=Number(btn.dataset.part);
  if(!row||btn.dataset.soloManual!==row.key||!row.choices.includes(part))return;
  const a=soloAnswers[row.key];if(!a)return;
  a.manual=a.manual||{};a.manual[part]=!a.manual[part];
  p.paused=true;clearTimeout(soloPlaybackTimer);soloPlaybackTimer=null;
  soloPlaybackFeedback();soloPlaybackSchedule(soloPlaybackNext,2600);
 });
 $("soloNext").addEventListener("click",()=>soloMove(1));
 $("soloPrev").addEventListener("click",()=>soloMove(-1));
 $("soloReviewPrev").addEventListener("click",soloPlaybackPrevious);
 $("soloAnswer").addEventListener("input",soloStoreInput);
 $("soloAnswer").addEventListener("change",soloStoreInput);
 $("soloAnswer").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches("input:not([type=checkbox])")){e.preventDefault();const fields=[...$("soloAnswer").querySelectorAll("input:not([type=checkbox])")];const idx=fields.indexOf(e.target);if(idx>=0&&idx<fields.length-1)fields[idx+1].focus();else soloMove(1);}});
 $("hostReviewBtn").addEventListener("click",()=>{const sl=currentSlide();if(sl.kind!=="score")return;hostReviewRound=sl.r;autoShowAnswers=true;setSlideIndex(sl.r===0&&connectionHintText()?CONNECTION_HINT_INDEX:SLIDES.findIndex(x=>x.kind==="question"&&x.r===sl.r));});
 $("printSheets").addEventListener("click",printPubAnswerSheets);
}
