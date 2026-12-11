
"use strict";
let hostReviewRound=null;
let soloAt=0,soloAnswers={},soloDone=new Set(),soloTotals={},soloStarted=false;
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
 if(code==="abc")return choice((q.options||[]).map((x,i)=>[["A","B","C"][i],["A","B","C"][i]+") "+x]));
 if(code==="vjerovali")return choice([["Točno","Točno"],["Netočno","Netočno"]]);
 if(code==="pjevaj")return field(0,"1a. Izvođač")+field(1,"1b. Pjesma");
 if(code==="nabroji")return Array.from({length:5},(_,i)=>field(i,"Odgovor "+(i+1))).join("");
 if(code==="kocka")return field(0,"Tvoj odgovor")+'<label class="solo-risk"><input type="checkbox" id="soloRisk"'+(a.risk?' checked':'')+'> Zaokruži odgovor (+2 ako je točan, −1 ako je netočan)</label>';
 return field(0,code==="procjena"?"Tvoja brojčana procjena":"Tvoj odgovor");
}
function renderSolo(){
 const sl=SLIDES[soloAt];if(!sl)return;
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
  const done=soloDone.has(sl.r),root=$("soloReview");
  if(!done){root.innerHTML='<h2>Kraj '+(sl.r+1)+'. kruga</h2><p>Provjeri svoje odgovore prije otkrivanja. Nakon prikaza više ih ne možeš mijenjati.</p>';return;}
  const rows=soloRoundRows(sl.r),total=rows.reduce((sum,x)=>sum+x.score,0);soloTotals[sl.r]=total;
  root.innerHTML='<h2>Rezultati '+(sl.r+1)+'. kruga</h2>'+rows.map(x=>'<div class="solo-result"><div class="solo-result-title"><strong>'+esc(x.label)+'</strong><span class="solo-points '+(x.score<=0?"zero":"")+'">'+esc(x.score)+" / "+esc(x.max)+' b</span></div><div class="solo-result-columns"><div class="'+(x.accepted||x.score>0?'solo-given-correct':'solo-given-wrong')+'"><small>Tvoj odgovor</small>'+esc(x.given)+'</div><div><small>Točan odgovor</small>'+esc(x.expected)+'</div></div>'+soloManualMarkup(x)+'</div>').join("")+'<div class="solo-total">Bodovi kruga: '+total+' / '+roundMax(sl.r)+'<br>Ukupno: '+Object.values(soloTotals).reduce((a,b)=>a+b,0)+' / '+ROUNDS.slice(0,sl.r+1).reduce((sum,_,r)=>sum+roundMax(r),0)+'</div>';
  return;
 }
 const data=sharedSlide(soloAt);
 if(sl.kind==="welcome"){data.rules=["Kviz ima 3 kruga.","Upisuj odgovore ispod pitanja.","Na kraju svakog kruga možeš provjeriti sve odgovore i bodove."];data.ending="Sretno!";}
 renderSharedSlide($("soloPreview"),data,{localMedia:true,mediaKind:"solo"});
 if(isQuestion){
  const q=itemAt(sl.r,sl.s,sl.i),code=ROUNDS[sl.r].sections[sl.s].code,a=soloAnswers[keyOf(sl.r,sl.s,sl.i)]||{};
  $("soloAnswer").innerHTML=soloInputMarkup(sl,q,a);
  const needsMedia=["pjevaj","stihovi","vizualni"].includes(code)||(/dodaj.*(slik|fotografij)|dodati.*(slik|fotografij)|učitaj.*(audio|isječak)/i.test(q.note||""));
  if(needsMedia&&!q.mediaId&&!q.mediaUrl&&!q.optionImages?.some(Boolean)&&!q.optionMediaIds?.some(Boolean)){
   $("soloMediaNotice").hidden=false;$("soloMediaNotice").textContent="Za ovo pitanje izvorni multimedijski prilog još nije dostupan. Možeš ga preskočiti.";
  }
 }else $("soloAnswer").replaceChildren();
}
function soloMove(delta){
 const sl=SLIDES[soloAt];
 if(delta>0&&sl.kind==="score"&&!soloDone.has(sl.r)){soloDone.add(sl.r);renderSolo();return;}
 if(delta>0&&sl.kind==="score"&&sl.r===2){soloStarted=false;showView("home");return;}
 if(delta>0&&sl.kind==="thanks"){soloStarted=false;showView("home");return;}
 if(delta<0&&$("soloPrev").disabled)return;
 const active=document.activeElement;
 if(active&&$("soloAnswer").contains(active))active.blur();
 soloAt=Math.min(SLIDES.length-1,Math.max(0,soloAt+delta));renderSolo();
 if(SLIDES[soloAt].kind==="score")$("soloReview").scrollTop=0;
}
function soloStoreInput(e){
 const sl=SLIDES[soloAt];if(sl.kind!=="question"||soloDone.has(sl.r))return;
 const a=soloAnswers[keyOf(sl.r,sl.s,sl.i)]??={values:[],risk:false};
 if(e.target.id==="soloRisk")a.risk=e.target.checked;
 else if(e.target.dataset.soloValue!==undefined)a.values[Number(e.target.dataset.soloValue)]=e.target.value;
}
function printPubAnswerSheets(){
 let root=$("printPubSheets");if(!root){root=document.createElement("div");root.id="printPubSheets";document.body.append(root);}
 root.innerHTML=ROUNDS.map((round,r)=>'<section class="print-round"><h1>'+esc(project.title)+' · '+esc(round.name)+'</h1><p>Ekipa: ___________________________________ &nbsp; Bodovi: ______ / '+roundMax(r)+'</p><div class="print-grid">'+round.sections.map((rub,s)=>'<div class="print-rubric"><h2>'+esc(rubricDisplayName(rub.name))+'</h2>'+Array.from({length:rub.count},(_,i)=>{
  const labels=rub.code==="pjevaj"?["1a","1b"]:rub.code==="nabroji"?["1a","1b","1c","1d","1e"]:[labelItem(r,s,i)];
  return labels.map(label=>'<div class="print-row"><span>'+esc(label)+'</span><span>'+(rub.code==="kocka"?"□":"&nbsp;")+'</span><span>&nbsp;</span></div>').join("");
 }).join("")+'</div>').join("")+'</div></section>').join("");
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
 bindPubSwipe($("previewPane").closest(".host-display"),()=>currentView==="host"&&!stageMode,delta=>changePosition(delta));
 bindPubSwipe($("soloDisplay"),()=>currentView==="solo"&&!stageMode,delta=>soloMove(delta));
 $("soloStart").addEventListener("click",()=>{
  if(!soloStarted||confirm("Započeti novu samostalnu igru?")){soloAt=0;soloAnswers={};soloDone=new Set();soloTotals={};soloStarted=true;}
  endPairing();if(channel){channel.close();channel=null;}showView("solo");
 });
 $("soloReview").addEventListener("click",e=>{
  const btn=e.target.closest("button[data-solo-manual]"),sl=SLIDES[soloAt];
  if(!btn||sl.kind!=="score"||!soloDone.has(sl.r))return;
  const key=btn.dataset.soloManual,[r,s,i]=key.split("-").map(Number),part=Number(btn.dataset.part);
  if(r!==sl.r)return;
  const q=itemAt(r,s,i),a=soloAnswers[key];
  if(!q||!a||!soloManualChoices(r,s,i,q,a).includes(part))return;
  a.manual=a.manual||{};a.manual[part]=!a.manual[part];
  renderSolo();
  const replacement=[...$("soloReview").querySelectorAll("button[data-solo-manual]")].find(b=>b.dataset.soloManual===key&&Number(b.dataset.part)===part);
  replacement?.focus({preventScroll:true});
 });
 $("soloNext").addEventListener("click",()=>soloMove(1));
 $("soloPrev").addEventListener("click",()=>soloMove(-1));
 $("soloAnswer").addEventListener("input",soloStoreInput);
 $("soloAnswer").addEventListener("change",soloStoreInput);
 $("soloAnswer").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches("input:not([type=checkbox])")){e.preventDefault();const fields=[...$("soloAnswer").querySelectorAll("input:not([type=checkbox])")];const idx=fields.indexOf(e.target);if(idx>=0&&idx<fields.length-1)fields[idx+1].focus();else soloMove(1);}});
 $("hostReviewBtn").addEventListener("click",()=>{const sl=currentSlide();if(sl.kind!=="score")return;hostReviewRound=sl.r;autoShowAnswers=true;setSlideIndex(SLIDES.findIndex(x=>x.kind==="question"&&x.r===sl.r));});
 $("printSheets").addEventListener("click",printPubAnswerSheets);
}
