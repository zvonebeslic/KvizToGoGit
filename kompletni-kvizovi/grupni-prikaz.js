"use strict";
// Shared slide markup copied from the solo renderer; no editor or answer key is loaded.
(()=>{
const esc=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
function safeUrl(raw){try{const u=new URL(raw);return ["https:","http:"].includes(u.protocol)?u.href:"";}catch{return "";}}
function pictureScale(v){const n=Number(v);return v==null||v===""||!Number.isFinite(n)?100:Math.max(10,Math.min(300,Math.round(n)));}
function questionScale(v){const n=Number(v);return Number.isFinite(n)&&n>=.7&&n<=1.5?Math.round(n*10)/10:1;}
function hasSingleQuestionImage(s){return String(s.mediaType||"").startsWith("image/");}
function hostClock(ms){const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");}
function renderSharedSlide(root,slide){
 if(!root||!slide||slide.kind!=="ktg-slide")return;
 const type=slide.slideType||"question";
 const textNumber=n=>Number(n||0).toLocaleString("hr-HR",{maximumFractionDigits:2});
 const inner=(cls,body)=>'<div class="screen-inner slide-content '+cls+'">'+body+'</div>';
 if(type==="welcome"){
  const rules=(slide.rules||[]).map(rule=>'<li>'+esc(rule)+'</li>').join("");
  root.innerHTML=inner("slide--welcome",
   '<div class="slide-center"><div class="slide-kicker">KVIZTOGO · KVIZ OPĆEG ZNANJA</div>'+
   '<div class="slide-hero">'+esc(slide.title||"Dobrodošli!")+'</div>'+
   '<div class="slide-subtitle">'+esc(slide.subtitle||"Kviz Općeg Znanja")+'</div>'+
   '<div class="welcome-summary">3 kruga · maksimalno '+textNumber(slide.maxPoints)+' bodova</div>'+
   '<ul class="welcome-rules">'+rules+'</ul>'+
   '<div class="slide-goodluck">'+esc(slide.ending||"Sretno svima!")+'</div></div>');
  return;
 }
 if(type==="thanks"){
  root.innerHTML=inner("slide--thanks",
   '<div class="slide-center">'+
   '<div class="slide-hero thanks-hero">'+esc(slide.title||"Hvala vam na igri!")+'</div>'+
   '<div class="thanks-website" aria-label="'+esc(slide.website||"KvizToGo.com")+'">'+
    '<span class="thanks-kviz">Kviz</span><span class="thanks-to">To</span><span class="thanks-go">Go</span><span class="thanks-dotcom">.com</span></div>'+
   '</div>');
  return;
 }
 if(type==="round"){
  root.innerHTML=inner("slide--round",
   '<div class="slide-center">'+
   '<div class="slide-hero">'+esc(slide.roundName||"KRUG")+'</div>'+
   (Number.isInteger(slide.questionCount)?'<div class="rubric-question-count">('+slide.questionCount+' pitanja)</div>':'')+
   '<div class="slide-subtitle">Maksimalno '+textNumber(slide.maxPoints)+' bodova</div>'+
   '<div class="slide-rule-meta">'+esc(slide.sectionsCount||"")+' rubrika</div></div>');
  return;
 }
 if(type==="connectionHint"){
  root.innerHTML=inner("slide--connection-hint",'<div class="slide-center"><div class="slide-kicker">'+esc(slide.roundName||"")+'</div><div class="rubric-hero">'+esc(slide.sectionTitle||"")+'</div><div class="screen-title" style="text-align:center;text-wrap:balance">'+esc(slide.connectionText||"")+'</div></div>');
  return;
 }
 if(type==="section"){
  // Recognize the rubric also from its visible title: remote displays may receive older slide data.
  const kaladontSlide=slide.sectionCode==="kaladont"||/KA\s*-\s*LA\s*-\s*DONT/i.test(slide.sectionTitle||"");
  const specialExamples=slide.sectionCode==="povezano"?
   '<div class="rubric-examples" aria-label="Primjeri poveznica">'+
    '<div class="rubric-example-group">Primjer: (Pan<span class="ktg-gold">dora</span>, El <span class="ktg-gold">Dora</span>do, <span class="ktg-gold">Dora</span> Kurpić, Dia<span class="ktg-gold">dora</span>)</div>'+
    '<div class="rubric-example-group">(<span class="ktg-gold">Lovac</span> u žitu, <span class="ktg-gold">Kralj</span>evstvo nebesko, Turopoljski <span class="ktg-gold">top</span>, Nilski <span class="ktg-gold">konj</span>)</div>'+
   '</div>':
   kaladontSlide?
   '<div class="rubric-examples" aria-label="Povezana posljednja i prva dva slova">'+
    '<div class="rubric-example-group">(Trok<span class="ktg-gold" style="color:#bd9c63">ut</span> - <span class="ktg-gold" style="color:#bd9c63">Ut</span>akmi<span class="ktg-gold" style="color:#bd9c63">ca</span> - <span class="ktg-gold" style="color:#bd9c63">Ca</span>nber<span class="ktg-gold" style="color:#bd9c63">ra</span> - <span class="ktg-gold" style="color:#bd9c63">Ra</span>zlom<span class="ktg-gold" style="color:#bd9c63">ak</span> - <span class="ktg-gold" style="color:#bd9c63">Ak</span>ropola)</div>'+
   '</div>':
   slide.sectionCode==="slovo"?
   '<div class="rubric-examples" aria-label="Primjer odgovora na slovo P">'+
    '<div class="rubric-example-group">(<span class="ktg-gold" style="color:#bd9c63">P</span>ortugal, <span class="ktg-gold" style="color:#bd9c63">P</span>ortret, <span class="ktg-gold" style="color:#bd9c63">P</span>alma, <span class="ktg-gold" style="color:#bd9c63">P</span>ištolj, <span class="ktg-gold" style="color:#bd9c63">P</span>luton, <span class="ktg-gold" style="color:#bd9c63">P</span>ayPal)</div>'+
   '</div>':
   slide.sectionCode==="premetaljka"?
   '<div class="rubric-examples" aria-label="Primjer premetaljke">'+
    '<div class="rubric-example-group">(Primjer: Ten Elite Brains - <span class="ktg-gold">Albert Einstein</span>)</div>'+
   '</div>':
   slide.sectionCode==="asocijacija"?
   '<div class="rubric-examples rubric-association-examples" aria-label="Dva primjera asocijacija">'+
    '<div class="rubric-example-group">(Primjer: Smiljan, Struja, New York, Golubovi = <span class="ktg-gold">Nikola Tesla</span>)</div>'+
    '<div class="rubric-example-group">(Primjer 2: Pijesak, Tourbillion, Ruka, Big Ben = <span class="ktg-gold">Sat</span>)</div>'+
   '</div>':
   slide.sectionCode==="abecedalica"?
   '<div class="rubric-examples" aria-label="Primjer abecednog redoslijeda">'+
    '<div class="rubric-example-group">(Primjer: <span class="ktg-gold">L</span>uka Modrić, <span class="ktg-gold">L</span>jubljana, <span class="ktg-gold">M</span>aori, <span class="ktg-gold">N</span>igdjezemska, <span class="ktg-gold">N</span>juškalo)</div>'+
   '</div>':
   slide.sectionCode==="gameover"?
   '<div class="rubric-examples" aria-label="Dva primjera igre Game Over Time">'+
    '<div class="rubric-example-group" style="color:#bd9c63"><span style="color:#edf3fb">(Primjer:</span> Deep <span class="ktg-gold">Purple</span> - <span class="ktg-gold">Purple</span> Rain = Deep <span class="ktg-gold">Purple</span> Rain)</div>'+
    '<div class="rubric-example-group" style="color:#bd9c63">(Michael <span class="ktg-gold">Owen</span> - <span class="ktg-gold">Owen</span> Wilson = Michael <span class="ktg-gold">Owen</span> Wilson)</div>'+
   '</div>':"";
  root.innerHTML=inner("slide--section",
   '<div class="slide-center">'+
   '<div class="slide-hero rubric-hero">'+esc(slide.sectionTitle||"Rubrika")+'</div>'+
   (Number.isInteger(slide.sectionQuestionCount)&&slide.sectionQuestionCount>0?
    '<div class="rubric-question-count">('+slide.sectionQuestionCount+' '+(slide.sectionQuestionCount===1?'pitanje':'pitanja')+')</div>':'')+
   '<div class="rubric-description">'+esc(slide.description||"")+'</div>'+
   (slide.sectionCode==="pjevaj"?'<div class="rubric-song-note">(1a. Ime pjesme / 1b. Ime izvođača)</div>':"")+
   (slide.sectionCode==="abc"?'<div class="rubric-instruction">Zaokruži slovo na pitanju za odgovor koji misliš da je točan.</div>':"")+
   (slide.sectionCode==="asocijacija"?'<div class="rubric-association-note">Konačno rješenje može biti bilo što.</div>':"")+
   (specialExamples|| (slide.example?'<div class="rubric-example">'+esc(slide.example)+'</div>':""))+'</div>');
  return;
 }
 if(type==="roundEnd"){
  const until=Number(slide.breakUntil)||0;
  root.innerHTML=inner("slide--round",'<div class="slide-center"><div class="slide-kicker">KVIZTOGO · '+(Number(slide.roundIndex)+1)+'. KRUG</div><div class="slide-hero">'+(until?"Pauza":"Krug završen!")+'</div>'+(until?'<div class="host-break-count" data-host-break-until="'+until+'">'+hostClock(until-Date.now())+'</div><div class="slide-subtitle">Nastavljamo nakon pauze</div>':'<div class="slide-subtitle">Uskoro nastavljamo.</div>')+'</div>');
  return;
 }
 if(type==="score"){
  const heads='<thead><tr><th>Ekipa</th><th>1. krug</th><th>2. krug</th><th>3. krug</th><th>Ukupno</th></tr></thead>';
  const hiddenCount=Math.max(0,Math.floor(Number(slide.boardHiddenCount)||0));
  const placeholders=Array.from({length:hiddenCount},(_,i)=>
   '<tr class="board-concealed"><th scope="row">'+(i+1)+'. ???</th><td colspan="4">Čeka se otkrivanje</td></tr>').join("");
  const rows=(slide.board||[]).map((t,i)=>
   '<tr><th scope="row">'+esc(t.rank||hiddenCount+i+1)+'. '+esc(t.name)+'</th>'+
   (t.rounds||[]).map(v=>'<td>'+(v===null||v===undefined?'—':textNumber(v))+'</td>').join("")+
   '<td class="stage-total">'+textNumber(t.score)+'</td></tr>').join("");
  const pending=!!slide.boardPending;
  root.innerHTML=inner("slide--score",
   '<div class="slide-kicker">REZULTATI · '+esc(slide.quizTitle||"KvizToGo")+'</div>'+
   '<div class="score-heading">🏆 '+esc(slide.scoreTitle||"Ljestvica")+'</div>'+
   (pending?'<div class="board-pending">Čekamo objavu rezultata…</div>':
    '<div class="stage-leaderboard-wrap"><table class="stage-leaderboard">'+heads+'<tbody>'+
    (placeholders+rows||'<tr><td colspan="5" class="empty-board">Nema ekipa za prikaz.</td></tr>')+
    '</tbody></table></div>'));
  return;
 }
 const question=String(slide.question||"");
 const fontScale=questionScale(slide.questionScale);
 const questionProgress=slide.sectionCode==="gameset"&&slide.seriesNumber&&slide.seriesQuestion?
  slide.seriesNumber+". SERIJA · PITANJE "+slide.seriesQuestion+"/3":
  Number.isInteger(slide.rubricQuestion)&&Number.isInteger(slide.rubricQuestionCount)&&slide.rubricQuestionCount>0?
   "PITANJE "+slide.rubricQuestion+"/"+slide.rubricQuestionCount:"";
 // Keep the lyric blanks on BOTH presenter and audience views, before AND after reveal.
 // Each short underline represents one letter; spaces between groups are words.
 const lyricLengths=slide.sectionCode==="stihovi"&&Array.isArray(slide.lyricWordLengths)?
  slide.lyricWordLengths.filter(n=>Number.isInteger(n)&&n>0&&n<=120):[];
 // The correct letters arrive only when the presenter reveals the answer.
 // Derive them from the existing revealed answer so no lyrics leak early.
 const lyricLetters=slide.sectionCode==="stihovi"&&slide.revealed?
  String(slide.answer||"").trim().split(/\s+/u)
   .map(word=>word.match(/[\p{L}\p{N}]/gu)||[]).filter(word=>word.length>0):[];
 const lyricBlanks=slide.sectionCode!=="stihovi"?"":lyricLengths.length?
  '<div class="lyric-blanks'+(slide.revealed?' lyric-blanks-revealed':'')+'" role="img" aria-label="'+
   (slide.revealed&&lyricLetters.length?esc(slide.answer):lyricLengths.length+' riječi: '+lyricLengths.join(", ")+' slova')+'">'+
   lyricLengths.map((length,wordIndex)=>'<span class="lyric-word" aria-hidden="true">'+
    Array.from({length},(_,letterIndex)=>'<span class="lyric-letter">'+
     (slide.revealed?esc(lyricLetters[wordIndex]?.[letterIndex]||""):"")+'</span>').join("")+
    '</span>').join("")+'</div>':
  '<div class="lyric-blanks-missing">Za prikaz crtica prvo upiši odgovor u uređivaču.</div>';
 // Every question has a fixed font size for its screen, regardless of character count.
 // The CSS also keeps ABC options at that same size.
 const imageChoices=slide.sectionCode==="abc"&&Array.isArray(slide.optionImages)&&slide.optionImages.length===3&&
  (slide.optionImages.some(Boolean)||slide.optionMediaIds?.some(Boolean));
 const choices=(slide.choices||[]).map((t,i)=>{
  const isCorrect=!!slide.revealed&&!!slide.correct&&
   (String(t).startsWith(slide.correct+")")||String(t)===slide.correct);
  if(imageChoices){
   const letter=["A","B","C"][i]||"";
   const raw=String(slide.optionImages[i]||"");
   const img=/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]{1,44000}$/.test(raw)?raw:safeUrl(raw);
   const name=String(t).replace(/^[ABC]\)\s*/,"");
   return '<div class="screen-choice image-choice'+(isCorrect?" correct":"")+'">'+
    '<div class="image-choice-heading"><strong class="image-choice-letter">'+letter+')</strong>'+
    (slide.revealed?'<span class="image-choice-caption'+(isCorrect?" image-choice-revealed":"")+'">'+esc(name)+'</span>':"")+'</div>'+
    (img?'<div class="image-choice-viewport"><img src="'+esc(img)+'" alt="Slika ponuđenog odgovora '+letter+'" loading="eager" style="--image-scale:'+(pictureScale(slide.optionMediaScales?.[i])/100)+'"></div>':'<span class="image-choice-placeholder">Slika '+letter+' još nije učitana</span>')+
    '</div>';
  }
  return '<div class="screen-choice'+(isCorrect?" correct":"")+'">'+esc(t)+'</div>';
 }).join("");
 const singleImage=hasSingleQuestionImage(slide);
 const textOnly=!singleImage&&!imageChoices&&!slide.musicAudio&&!slide.mediaUrl&&!slide.preloadMediaId&&!slide.preloadAssetKey&&!slide.mediaMissing&&!slide.mediaType;
 const imageZoomClass=singleImage&&pictureScale(slide.mediaScale)>=175?" zoom-image-xl":
  singleImage&&pictureScale(slide.mediaScale)>=125?" zoom-image-large":"";
 const answerMarkup=
  (slide.revealed&&slide.sectionCode!=="stihovi"&&slide.sectionCode!=="abc"?'<div class="screen-answer">'+esc(slide.answer||"Odgovor još nije upisan.")+'</div>':"")+
  (slide.revealed&&slide.sectionCode==="vjerovali"&&slide.truthExplanation?
   '<div class="truth-answer-note">('+esc(slide.truthExplanation)+')</div>':"")+
  (slide.revealed&&slide.sectionCode==="asocijacija"&&slide.associationExplanation?
   '<div class="association-answer-note">('+esc(slide.associationExplanation)+')</div>':"")+
  (slide.revealed&&slide.sectionCode==="procjena"&&slide.estimateRange?
   '<div class="estimate-accepted-range"><span>Priznaje se raspon:</span> '+esc(slide.estimateRange)+'</div>':"");
 root.innerHTML=inner("slide--question",
  '<div class="screen-head"><span>'+esc(slide.roundName||"")+'</span><strong>'+esc(slide.sectionTitle||"")+'</strong>'+
   (questionProgress?'<div class="rubric-question-progress">'+esc(questionProgress)+'</div>':"")+'</div>'+
  '<div class="screen-body'+(singleImage?' has-single-image'+imageZoomClass:textOnly?' text-only-question':'')+'" style="--question-scale:'+fontScale+'">'+
  (singleImage?'<div class="question-copy">':"")+
  '<div class="screen-title question-fixed"'+(slide.sectionCode==="povezano"&&!singleImage?' style="text-align:center;text-wrap:balance"':"")+'>'+esc(question)+'</div>'+
  lyricBlanks+
  (choices?'<div class="screen-choices'+(slide.sectionCode==="abc"?" abc-choices":"")+(imageChoices?" image-choices":"")+'">'+choices+'</div>':"")+
  (singleImage?answerMarkup+'</div>':"")+
  '<div class="screen-media"></div>'+
  (!singleImage?answerMarkup:"")+
  '</div>');
 const target=root.querySelector(".screen-media");
 if(target&&slide.mediaUrl){
  const src=safeUrl(slide.mediaUrl);
  if(src){
   if(/^(audio|video)\//.test(slide.mediaType||"")){
    if(!slide.revealed){
     const isAudio=slide.mediaType.startsWith("audio/");
     target.innerHTML=(isAudio?'<div class="solo-song-panel"><div class="solo-song-count" id="groupMediaCountdown"></div><div class="solo-song-label" id="groupMediaStatus">Pripremi se za isječak</div><button type="button" id="groupPlayMedia" hidden>Pokreni zvuk</button></div>':'')+
      '<'+(isAudio?'audio':'video')+' class="group-sync-media" '+(isAudio?'hidden':'playsinline')+' preload="auto" src="'+esc(src)+'"></'+(isAudio?'audio':'video')+'>';
    }
   }else target.innerHTML='<img src="'+esc(src)+'" alt="Slika uz pitanje" style="max-width:100%;max-height:100%;object-fit:contain">';
  }
 }
}
window.KTGGroupSlide=renderSharedSlide;
})();
