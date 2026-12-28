"use strict";
(()=>{const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),db=window.supabase?.createClient("https://hssfjguysejbosvholqu.supabase.co","sb_publishable_1wlZVov1csReXuZEgcuInA_7F7_gzIy"),endpoint="https://hssfjguysejbosvholqu.supabase.co/functions/v1/ktg-group-quiz";
const esc=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
let user,code="",state=null,offset=0,phaseKey="",question=null,localViewer=params.get("tv")==="1",inFlight=false,pollId,saveId,saveQueue=Promise.resolve(),dirty=false,activeStep=-1,lastAnswer=null,playStart=0;
function notice(s="",bad=false){$("notice").textContent=s;$("notice").className=bad?"error":"good";}
function err(e){notice(e?.message||String(e),true);}
const GUEST_KEY="ktg-private-pub-guest-v1";let guestToken="";
function guest(){if(guestToken)return guestToken;try{guestToken=localStorage.getItem(GUEST_KEY)||"";}catch{}if(!/^[0-9a-f]{64}$/.test(guestToken)){guestToken=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,"0")).join("");try{localStorage.setItem(GUEST_KEY,guestToken);}catch{}}return guestToken;}
async function call(action,payload={}){const headers={"Content-Type":"application/json","apikey":"sb_publishable_1wlZVov1csReXuZEgcuInA_7F7_gzIy"};let identity={guest:guest()};if(user){const {data}=await db.auth.getSession();const token=data?.session?.access_token;if(!token)throw Error("Sesija je istekla. Osvježi stranicu.");headers.Authorization="Bearer "+token;identity={};}const controller=action==="answer"?new AbortController():null;const timeout=controller?setTimeout(()=>controller.abort(),10000):null;try{const res=await fetch(endpoint,{method:"POST",headers,signal:controller?.signal,body:JSON.stringify({action,...payload,...identity})});const result=await res.json();if(!res.ok||result.error)throw Object.assign(Error(result.error||"Poslužitelj nije dostupan."),{status:res.status});return result;}finally{if(timeout!==null)clearTimeout(timeout);}}
function localDate(d){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);}
function fmt(d){return new Date(d).toLocaleString("hr-HR",{dateStyle:"medium",timeStyle:"short"});}
function url(c,tv=false){const u=new URL("grupni-kviz.html",location.href);u.searchParams.set("code",c);if(tv)u.searchParams.set("tv","1");return u.href;}
function startRoom(c){location.href=url(c,localViewer);}
async function copyText(value){if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(value);return;}catch{}}const el=document.createElement("textarea");el.value=value;el.style.cssText="position:fixed;opacity:0;left:0;top:0";document.body.appendChild(el);el.select();const ok=document.execCommand("copy");el.remove();if(!ok)throw Error("Kopiranje nije dostupno. Označi i kopiraj poveznicu ručno.");}
function renderParticipants(s){const names=Array.isArray(s.players)?s.players:Array.isArray(s.ranking)?s.ranking.map(x=>x.name):null;if(!names)return;const teams=s.settings?.mode==="teams";$("participantsHeading").textContent=teams?"Prijavljene ekipe":"Prijavljeni igrači / ekipe";$("participantsCount").textContent="Ukupno: "+names.length;$("participantsList").innerHTML=names.length?names.map((name,i)=>'<div class="participant-row"><span class="participant-dot" aria-hidden="true"></span><span class="participant-number">'+(i+1)+'.</span><strong>'+esc(name)+'</strong></div>').join(""):"Još nema prijavljenih."; $("participantsPanel").hidden=false;}
function setupInvitation(c){const link=url(c);$("inviteUrl").value=link;$("inviteUrl").onclick=()=>{$("inviteUrl").select();};$("copyInvite").onclick=async()=>{try{await copyText(link);$("copyInvite").textContent="✓ Kopirano";setTimeout(()=>$("copyInvite").textContent="Kopiraj poveznicu",1800);}catch(e){err(e);}};$("addShortcut").onclick=()=>{const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);const android=/Android/i.test(navigator.userAgent);$("shortcutText").textContent=apple?"Otvori ovu sobu u Safariju, dodirni Dijeli pa Dodaj na početni zaslon.":android?"Otvori izbornik preglednika (⋮), odaberi Dodaj na početni zaslon, a zatim potvrdi stvaranje prečaca ove stranice. Ako nudi izbor između instalacije aplikacije i prečaca, odaberi prečac.":"U izborniku preglednika odaberi Stvori prečac ili Dodaj na početni zaslon, ako je dostupno. Možeš i spremiti ovu stranicu u knjižne oznake."; $("shortcutHelp").hidden=false;};$("closeShortcut").onclick=()=>$("shortcutHelp").hidden=true;}

function mediaMarkup(m){if(!m?.url)return "";const u=esc(m.url),t=m.type||"";if(t.startsWith("audio/"))return '<audio class="media" controls preload="auto" src="'+u+'"></audio>';if(t.startsWith("video/"))return '<video class="media" controls playsinline preload="auto" src="'+u+'"></video>';return '<img class="media" src="'+u+'" alt="Slika uz pitanje">';}
function answerInputs(q,a){const values=a?.values||[],field=(i,label)=>'<label>'+esc(label)+'<input class="ans" data-part="'+i+'" maxlength="300" autocomplete="off" value="'+esc(values[i]||"")+'" placeholder="Upiši odgovor"></label>';const choice=options=>'<label>Tvoj odgovor<select class="ans" data-part="0"><option value="">Odaberi odgovor</option>'+options.map(([v,l])=>'<option value="'+esc(v)+'"'+(values[0]===v?' selected':'')+'>'+esc(l)+'</option>').join("")+'</select></label>';
if(q.code==="abc")return choice(q.options.map((x,i)=>["ABC"[i],q.images?.some(Boolean)?"ABC"[i]:"ABC"[i]+") "+x]));
if(q.code==="vjerovali")return choice([["Točno","Točno"],["Netočno","Netočno"]]);
if(q.code==="pjevaj")return field(0,"1a. Izvođač")+field(1,"1b. Pjesma");
if(q.code==="nabroji")return Array.from({length:5},(_,i)=>field(i,"Odgovor "+(i+1))).join("");
return field(0,q.code==="procjena"?"Tvoja brojčana procjena":"Tvoj odgovor")+(q.code==="kocka"?'<label style="display:flex;align-items:center"><input type="checkbox" class="ans-risk" '+(a?.risk?"checked":"")+'> Zaokruži (+2 za točan, −1 za netočan)</label>':"");}
function table(rows,s){let list=rows||[];if(s.kind==="ranking"&&s.settings.ranking==="single"){const elapsed=20-(s.deadline-(Date.now()+offset))/1000;const count=Math.max(1,Math.min(list.length,Math.floor(elapsed/Math.max(.2,16/list.length))+1));list=list.slice(-count);}
return '<div id="rankRows">'+list.map((x,i)=>{const rank=(rows||[]).indexOf(x)+1;return '<div class="row"><span>'+rank+'.</span><strong>'+esc(x.name)+'</strong><span>'+x.total.toLocaleString("hr-HR")+' bod. · '+x.correct+' toč.</span></div>';}).join("")+'</div>';}
function reviewMarkup(list){return list.map(x=>'<div class="review"><strong>'+esc(x.question)+'</strong><p>Točno: '+esc(x.expected)+'</p>'+(localViewer||state.viewer?"":'<p>Tvoj odgovor: '+esc(x.given.filter(Boolean).join(" · ")||"Bez odgovora")+' · <b>'+x.points+' bod.</b></p>')+'</div>').join("");}
let analyticsStarted=false,analyticsLastTry=0,analyticsVisibleBefore=false;
document.addEventListener("visibilitychange",()=>{if(document.hidden)analyticsVisibleBefore=false;});
const pendingAnswers=new Map(),latestAnswers=new Map();
let savingRound=false,roundLoading=false;
const roundOpen=()=>!!state&&!state.viewer&&!localViewer&&Number.isFinite(state.roundLockAt)&&Date.now()+offset<state.roundLockAt&&["question","section"].includes(state.kind);
function answerSnapshot(root=$("soloAnswer")){const a=[];root.querySelectorAll(".ans").forEach(x=>a[Number(x.dataset.part)]=x.value);return {values:a,risk:!!root.querySelector(".ans-risk")?.checked};}
function writeInputs(root,a){if(!root||!a)return;root.querySelectorAll(".ans").forEach(el=>{if(document.activeElement!==el)el.value=a.values?.[Number(el.dataset.part)]||"";});const risk=root.querySelector(".ans-risk");if(risk)risk.checked=!!a.risk;}
function saveStatus(msg){$("groupSaveStatus").textContent=msg;const el=$("saved");if(el)el.textContent=msg;const status=$("roundAnswerStatus");if(status)status.textContent=msg;}
// Keep only the newest edit per question. One timer handles typing and retries.
const retryDelays=[1000,2500,5000,10000,20000];
const rejectedAnswers=new Map();
let answerTimer=null;
function validStep(step){
 return Number.isSafeInteger(step)&&step>=0&&Number.isSafeInteger(state?.index)&&step<=state.index;
}
function scheduleAnswers(){
 clearTimeout(answerTimer);
 const now=Date.now()+offset;
 let next=Infinity;
 for(const entry of pendingAnswers.values())next=Math.min(next,entry.due,entry.lockAt);
 if(Number.isFinite(next))answerTimer=setTimeout(()=>void flushAnswers(false),Math.max(0,next-now));
}
function queueAnswer(step,a){
 if(!roundOpen()||!validStep(step))return;
 const now=Date.now()+offset;
 latestAnswers.set(step,a);
 rejectedAnswers.delete(step);
 pendingAnswers.set(step,{a,lockAt:state.roundLockAt,round:state.round,tries:0,due:Math.min(now+150,state.roundLockAt-500)});
 saveStatus("Spremanje…");scheduleAnswers();
}
function permanentAnswerError(e){
 // The group endpoint also returns 400 for internal failures. Retry unknown failures.
 return /Neispravno pitanje|zaključani ili pitanje još nije otvoreno|Nisi natjecatelj|Soba nije pronađena|Sesija je istekla|Ekran publike nema odgovore/i.test(e?.message||"")
  ||[401,403,404,413,422].includes(e?.status);
}
function showAnswerStatus(){
 const failed=[...rejectedAnswers].filter(([,entry])=>entry.round===state?.round);
 if(failed.length){saveStatus(failed[0][1].message);return;}
 const active=[...pendingAnswers.values()].filter(entry=>entry.round===state?.round);
 if(active.some(entry=>entry.due===Infinity))saveStatus("Odgovor nije potvrđen. Pokušaj ponovno izmjenom odgovora ili povratkom veze.");
 else if(active.length)saveStatus(active.some(entry=>entry.tries)?"Čekam vezu za ponovno spremanje…":"Spremanje…");
 else saveStatus("✓ Automatski spremljeno");
}
async function flushAnswers(immediate=true){
 if(savingRound||!pendingAnswers.size)return;
 savingRound=true;
 try{
  for(const [step,entry] of [...pendingAnswers]){
   if(pendingAnswers.get(step)!==entry)continue;
   const now=Date.now()+offset;
   if(now>=entry.lockAt||entry.round!==state?.round){
    pendingAnswers.delete(step);
    rejectedAnswers.set(step,{round:entry.round,message:"Krug je zaključan. Zadnja izmjena nije potvrđena."});
    continue;
   }
   if(entry.due>now&&(!immediate||entry.tries>0))continue;
   try{
    await call("answer",{code,step,...entry.a});
    if(pendingAnswers.get(step)===entry)pendingAnswers.delete(step);
   }catch(e){
    if(pendingAnswers.get(step)!==entry)continue;
    if(permanentAnswerError(e)){
     pendingAnswers.delete(step);
     rejectedAnswers.set(step,{round:entry.round,message:"Odgovor nije spremljen. "+e.message});
     continue;
    }
    const delay=retryDelays[entry.tries++];
    entry.due=delay===undefined?Infinity:Date.now()+offset+delay;
   }
  }
 }finally{
  savingRound=false;scheduleAnswers();
  if(roundOpen()||[...rejectedAnswers.values()].some(e=>e.round===state?.round))showAnswerStatus();
 }
}
function retryAfterReconnect(){
 for(const entry of pendingAnswers.values()){entry.tries=0;entry.due=0;}
 void flushAnswers();
}
function sendAnswer(){if(dirty&&activeStep>=0){dirty=false;queueAnswer(activeStep,answerSnapshot());}void flushAnswers();}
function updateRoundButton(){const btn=$("openRoundAnswers");if(btn)btn.hidden=!roundOpen();const dialog=$("roundAnswersDialog");if(dialog?.open&&!roundOpen()){dialog.close();} }
async function loadRoundAnswers(){
 if(!roundOpen()||roundLoading)return;const r=state.round,dialog=$("roundAnswersDialog"),list=$("roundAnswerList");roundLoading=true;
 try{const data=await call("roundAnswers",{code,round:r});if(!dialog.open||!roundOpen()||state.round!==r)return;
  for(const q of data.questions){if(!validStep(q.step)||list.querySelector('[data-step="'+q.step+'"]'))continue;
   const el=document.createElement("section");el.className="round-answer-item";el.dataset.step=String(q.step);el.innerHTML='<small class="muted">'+esc(q.rubric)+' · '+q.index+'</small><strong>'+esc(q.question)+'</strong>'+answerInputs(q,latestAnswers.get(q.step)||q.answer);
   const change=()=>{if(state?.round!==r||!list.contains(el))return;const answer=answerSnapshot(el);queueAnswer(q.step,answer);if(activeStep===q.step)writeInputs($("soloAnswer"),answer);};
   el.addEventListener("input",change);el.addEventListener("change",change);list.appendChild(el);
  }
  if(pendingAnswers.size||[...rejectedAnswers.values()].some(e=>e.round===r))showAnswerStatus();else $("roundAnswerStatus").textContent="Odgovori se automatski spremaju.";
 }catch(e){$("roundAnswerStatus").textContent=e.message;}finally{roundLoading=false;}
}
function openRoundAnswers(){
 if(!roundOpen())return;sendAnswer();$("roundAnswerList").replaceChildren();$("roundAnswerStatus").textContent="Učitavanje…";$("roundAnswersDialog").showModal();void loadRoundAnswers();
}
$("openRoundAnswers").addEventListener("click",openRoundAnswers);
$("closeRoundAnswers").addEventListener("click",()=>{$("roundAnswersDialog").close();void flushAnswers();});
window.addEventListener("online",retryAfterReconnect);document.addEventListener("visibilitychange",()=>{if(document.hidden)void flushAnswers();});
let mediaPhase="",mediaAttempted=false,mediaBlocked=false;
function slideData(s,q,revealed=false){
 const images=(q.images||[]).map(m=>m?.url||"");
 const media=q.media||null;
 return {kind:"ktg-slide",slideType:"question",quizTitle:"Kviz općeg znanja Vol. "+s.volume,roundName:(s.round+1)+". KRUG",sectionTitle:q.rubric,sectionCode:q.code,rubricQuestion:q.index,rubricQuestionCount:q.count,seriesNumber:q.code==="gameset"?Math.floor((q.index-1)/3)+1:0,seriesQuestion:q.code==="gameset"?(q.index-1)%3+1:0,question:q.question,questionScale:q.questionScale||1,mediaScale:100,optionMediaScales:q.optionMediaScales||[100,100,100],optionImages:images,choices:q.code==="abc"?(q.options||[]).map((x,i)=>"ABC"[i]+") "+x):q.code==="vjerovali"?["Točno","Netočno"]:[],lyricWordLengths:q.lyricLengths||[],mediaType:media?.type||"",mediaUrl:media?.url||q.mediaUrl||"",musicAudio:!!media?.type?.startsWith("audio/"),revealed,correct:revealed?q.correct:"",answer:revealed?q.answer:"",truthExplanation:q.truthExplanation,associationExplanation:q.associationExplanation,estimateRange:q.estimateRange};
}
function showSlide(data){window.KTGGroupSlide($("content"),{kind:"ktg-slide",...data});}
function showRanking(s){const rows=s.ranking||[];let visible=rows;if(s.kind==="ranking"&&s.settings.ranking==="single"){const elapsed=20-(s.deadline-(Date.now()+offset))/1000;const n=Math.max(1,Math.min(rows.length,Math.floor(elapsed/Math.max(.2,16/rows.length))+1));visible=rows.slice(-n);}
 showSlide({slideType:"score",quizTitle:"Kviz općeg znanja Vol. "+s.volume,scoreTitle:s.kind==="finished"?"Konačni rezultati":"Ljestvica nakon "+((s.round??0)+1)+". kruga",boardHiddenCount:rows.length-visible.length,board:visible.map((x,i)=>({name:x.name,rank:rows.length-visible.length+i+1,rounds:(x.rounds||[]).map((v,j)=>s.kind!=="finished"&&j>s.round?null:v),score:x.total}))});}
function playMedia(s,force=false){
 const player=$("content").querySelector(".group-sync-media");if(!player)return;
 const elapsed=(Date.now()+offset-s.phaseStart)/1000,lead=Number(s.mediaLead)||0,left=Math.ceil(lead-elapsed),count=$("groupMediaCountdown"),label=$("groupMediaStatus"),btn=$("groupPlayMedia");
 if(left>0){if(count)count.textContent=String(left);if(label)label.textContent="Isječak počinje za";return;}
 if(count)count.textContent="";if(mediaAttempted&&!force)return;
 if(player.readyState<1){if(label)label.textContent="Učitavanje isječka…";return;}
 mediaAttempted=true;const seek=Math.max(0,elapsed-lead);
 if(Number.isFinite(player.duration)&&seek>=player.duration){if(label)label.textContent="Isječak je završen";return;}
 if(Math.abs(player.currentTime-seek)>.75)try{player.currentTime=seek;}catch{}
 player.play().then(()=>{mediaBlocked=false;if(label)label.textContent="♪ Isječak se reproducira";if(btn)btn.hidden=true;}).catch(()=>{mediaBlocked=true;if(label)label.textContent="Dodirni za pokretanje zvuka";if(btn)btn.hidden=false;else{player.controls=true;}});
}
function render(s){
 const key=s.kind+":"+s.index,changed=key!==phaseKey;
 if(!changed){if(s.kind==="ranking")showRanking(s);return;}
 if(dirty&&activeStep>=0)sendAnswer();
 clearTimeout(saveId);dirty=false;activeStep=-1;phaseKey=key;mediaPhase=key;mediaAttempted=false;mediaBlocked=false;
 const playing=s.kind!=="lobby";updateRoundButton();if($("roundAnswersDialog").open)void loadRoundAnswers();document.body.classList.toggle("group-playing",playing);$("groupSoloStyle").disabled=!playing;
 $("phase").textContent=s.round===null?"":(s.round+1)+". KRUG";
 $("groupQuizTitle").textContent="Kviz općeg znanja Vol. "+s.volume;
 $("soloAnswerSlot").hidden=true;$("soloAnswer").hidden=true;$("soloPlaybackAnswer").hidden=true;$("soloAnswer").replaceChildren();$("soloPlaybackAnswer").replaceChildren();
 $("groupSaveStatus").textContent="Automatski tijek igre";
 if(s.kind==="lobby"){$("content").innerHTML='<h2>Čekaonica</h2><p>Automatski početak u zakazano vrijeme. Popis prijavljenih ekipa nalazi se ispod.</p>';return;}
 if(s.kind==="welcome")showSlide({slideType:"welcome",title:"Dobrodošli!",subtitle:"Kviz općeg znanja Vol. "+s.volume,maxPoints:88,rules:["Kviz ima 3 kruga.","Upisuj odgovore ispod pitanja.","Na kraju svakog kruga slijedi pregled odgovora i bodova."],ending:"Sretno!"});
 else if(s.kind==="round")showSlide({slideType:"round",roundName:s.roundMeta?.name||(s.round+1)+". KRUG",maxPoints:s.roundMeta?.maxPoints??[24,29,35][s.round],questionCount:s.roundMeta?.questionCount,sectionsCount:s.roundMeta?.sectionsCount??[6,6,7][s.round]});
 else if(s.kind==="section")showSlide({slideType:"section",sectionTitle:s.section.name,sectionCode:s.section.code,sectionQuestionCount:s.section.count,description:s.section.desc,sectionPoints:s.sectionPoints});
 else if(s.kind==="connectionHint")showSlide({slideType:"connectionHint",roundName:"1. KRUG",sectionTitle:"POVEZANO (NE)ZNANJE",connectionText:s.connectionText});
 else if(s.kind==="question"){
  question=s.question;if(!question){phaseKey="";return;}const q=question;showSlide(slideData(s,q));
  if(!s.viewer&&!localViewer){
   $("soloAnswerSlot").hidden=false;$("soloAnswer").hidden=false;
   $("soloAnswer").innerHTML=answerInputs(q,latestAnswers.get(s.index)||s.answer)+'<span id="saved" class="muted" style="font-size:.75rem">'+(s.answer?"✓ Odgovor spremljen":"Automatsko spremanje")+'</span>';activeStep=s.index;
   $("soloAnswer").querySelectorAll("input,select").forEach(el=>{const on=()=>{if(activeStep!==s.index||state?.index!==s.index||state.kind!=="question"||!$("soloAnswer").contains(el))return;queueAnswer(s.index,answerSnapshot());const other=$("roundAnswerList").querySelector('[data-step="'+activeStep+'"]');if(other)writeInputs(other,latestAnswers.get(activeStep));};el.addEventListener("input",on);el.addEventListener("change",on);});
  }
  const player=$("content").querySelector(".group-sync-media");if(player){
   player.addEventListener("loadedmetadata",()=>{if(phaseKey===key)playMedia(s);});
   player.addEventListener("ended",()=>{if($("groupMediaStatus"))$("groupMediaStatus").textContent="Isječak je završen";});
   const btn=$("groupPlayMedia");if(btn)btn.onclick=()=>playMedia(s,true);
   if(player.tagName==="VIDEO")player.controls=true;
   playMedia(s);
  }
 }
 else if(s.kind==="ranking"||s.kind==="finished")showRanking(s);
 else if(s.kind==="break")showSlide({slideType:"roundEnd",roundIndex:s.round,breakUntil:s.deadline-offset});
 else if(s.kind==="review"&&s.reviewSlide){
  showSlide(slideData(s,s.reviewSlide,true));const row=s.review?.[0];if(row&&!s.viewer&&!localViewer){
   $("soloAnswerSlot").hidden=false;$("soloPlaybackAnswer").hidden=false;
   const cls=row.points>0?"solo-playback-positive":"solo-playback-negative";
   $("soloPlaybackAnswer").innerHTML='<div class="solo-playback-label">Tvoj odgovor</div><div class="solo-playback-line"><span id="soloTypedAnswer" class="'+cls+'">'+esc(row.given.filter(Boolean).join(" · ")||"Bez odgovora")+'</span><span id="soloPlaybackStatus" class="'+cls+'">'+row.points+' / '+row.max+' b</span></div>';
  }
 }
 else if(s.kind==="review"||s.kind==="review_all"){$("content").innerHTML='<div class="screen-inner slide-content" style="overflow:auto"><h2>Točni odgovori</h2>'+reviewMarkup(s.review||[])+'</div>';}
}
function clock(){
 if(!state)return;const sec=Math.max(0,Math.ceil((state.deadline-(Date.now()+offset))/1000));
 $("timer").textContent=state.kind==="finished"?"":Math.floor(sec/3600)?Math.floor(sec/3600)+":"+String(Math.floor(sec/60)%60).padStart(2,"0")+":"+String(sec%60).padStart(2,"0"):Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
 if(state.kind==="ranking"&&state.settings.ranking==="single")showRanking(state);
 updateRoundButton();if(state.kind==="question"){playMedia(state);if(!roundOpen())document.querySelectorAll("#soloAnswer input,#soloAnswer select").forEach(el=>el.disabled=true);}
 if(state.kind==="break"){const el=$("content").querySelector(".host-break-count");if(el)el.textContent=$("timer").textContent;}
}
async function refresh(){if(inFlight)return;inFlight=true;try{const sent=Date.now(),analytics=!localViewer&&!document.hidden,track=analytics&&!analyticsStarted&&sent-analyticsLastTry>=5000;if(track)analyticsLastTry=sent;const visitorId=analytics&&!user?window.KvizSpecialTracking?.visitorId?.():null;const viewStep=analytics&&!analyticsVisibleBefore&&state?.kind==="question"?state.index:null;analyticsVisibleBefore=analytics;const s=await call("state",{code,known:state?.index??-999,knownKind:state?.kind||"",analytics,track,visitorId,viewStep});if(s.analyticsStarted===true)analyticsStarted=true;offset=s.serverNow-(sent+Date.now())/2;if(s.kind==="question"&&!s.question&&s.index===state?.index)s.question=question;if(s.kind===state?.kind&&s.index===state?.index){if(!s.ranking)s.ranking=state.ranking;if(!s.review)s.review=state.review;if(!s.reviewSlide)s.reviewSlide=state.reviewSlide;}state=s;render(s);renderParticipants(s);clock();notice();$("volume").textContent=s.volume;$("date").textContent="Početak: "+fmt(s.starts_at);if(s.kind==="finished")clearInterval(pollId);}catch(e){err(e);}finally{inFlight=false;}}
function busy(form,b){form.querySelectorAll("button").forEach(x=>x.disabled=b);}
async function init(){if(!db)throw Error("Supabase nije učitan.");const {data}=await db.auth.getSession();user=data?.session?.user&&!data.session.user.is_anonymous?data.session.user:null;const name=user?.user_metadata?.full_name||user?.user_metadata?.name||"";$("create").elements.name.value=name;$("join").elements.name.value=name;$("create").elements.volume.value=params.get("vol")==="2"?"2":"1";const selectedVol=params.get("vol");if(["1","2"].includes(selectedVol)){const select=$("create").elements.volume;const label=select.closest("label");select.hidden=true;const title=document.createElement("strong");title.textContent="Kviz općeg znanja Vol. "+selectedVol;label.appendChild(title);}$("create").elements.start.value=localDate(new Date(Date.now()+15*60000));$("setup").hidden=false;notice();if(params.get("join")==="1")$("join").scrollIntoView();
$("create").onsubmit=async e=>{e.preventDefault();busy(e.target,true);try{const f=Object.fromEntries(new FormData(e.target));const r=await call("create",{volume:Number(f.volume),name:f.name,starts_at:new Date(f.start).toISOString(),settings:f});startRoom(r.code);}catch(e){err(e);}finally{busy(e.target,false);}};
$("join").onsubmit=async e=>{e.preventDefault();busy(e.target,true);try{const f=Object.fromEntries(new FormData(e.target));localViewer=f.role==="viewer";const r=await call("join",{code:f.code,name:f.name,viewer:localViewer});startRoom(r.code);}catch(e){err(e);}finally{busy(e.target,false);}};
const c=String(params.get("code")||"").trim().toUpperCase();if(c){$("join").elements.code.value=c;$("join").elements.role.value=localViewer?"viewer":"player";if(!/^[A-HJ-NP-Z2-9]{12}$/.test(c)){notice("Neispravan kod.",true);return;}try{await call("state",{code:c});}catch(e){if(localViewer){try{await call("join",{code:c,name:name||"TV",viewer:true});}catch(e){err(e);return;}}else{$("joinHint").hidden=false;for(const el of $("setup").children)if(el.id!=="joinPanel")el.hidden=true;$("join").elements.code.readOnly=true;$("joinPanel").scrollIntoView({block:"start"});notice("Upiši ime i pridruži se privatnoj sobi.");return;}}code=c;$("setup").hidden=true;$("room").hidden=false;$("code").textContent=c;$("tvLink").href=url(c,true);setupInvitation(c);if(localViewer)document.body.classList.add("tv");$("copyCode").onclick=()=>copyText(c).then(()=>notice("Kod kopiran.")).catch(err);$("share").onclick=async()=>{try{const u=url(c);if(navigator.share)await navigator.share({title:"KvizToGo privatni kviz",text:"Pridruži se kvizu: "+c,url:u});else{await copyText(u);notice("Pozivnica kopirana.");}}catch(e){if(e.name!=="AbortError")err(e);}};$("cast").onclick=()=>{notice("Za prikaz bez koda koristi Cast / AirPlay ili zrcaljenje zaslona iz izbornika uređaja. Za samostalan TV otvori poveznicu TV / ekran za publiku.");};await refresh();pollId=setInterval(refresh,1800);setInterval(clock,200);document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});}}
init().catch(err);
})();