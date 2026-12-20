// Common profile, history, feedback and joker controls. Load before the game engine.
document.currentScript.insertAdjacentHTML("beforebegin", String.raw`
<!-- Atomski džokeri: prikazuju se samo dok je aktivno trenutačno pitanje -->
<div class="atomic-joker-toolkit" id="atomic-joker-toolkit" hidden>
  <button class="atomic-joker-main" id="atomic-joker-main" type="button" aria-expanded="false" aria-controls="atomic-joker-options" aria-label="Otvori atomske džokere">
    <span class="atomic-joker-orbit atomic-joker-orbit--one"><span class="atomic-joker-electron"></span></span>
    <span class="atomic-joker-orbit atomic-joker-orbit--two"><span class="atomic-joker-electron"></span></span>
    <span class="atomic-joker-orbit atomic-joker-orbit--three"><span class="atomic-joker-electron"></span></span>
    <span class="atomic-joker-nucleus" aria-hidden="true"></span>
  </button>

  <div class="atomic-joker-options" id="atomic-joker-options">
    <button class="atomic-joker-option" id="atomic-joker-letter" type="button">
      <span class="atomic-joker-option-orb" aria-hidden="true">A_</span>
      <span>
        <span class="atomic-joker-option-title" id="atomic-joker-letter-title">Džoker zovi</span>
        <span class="atomic-joker-option-status" id="atomic-joker-letter-status">Slovni trag</span>
      </span>
    </button>
    <button class="atomic-joker-option" id="atomic-joker-anagram" type="button">
      <span class="atomic-joker-option-orb" aria-hidden="true">↻</span>
      <span>
        <span class="atomic-joker-option-title" id="atomic-joker-anagram-title">Premetaljkom do odgovora</span>
        <span class="atomic-joker-option-status" id="atomic-joker-anagram-status">Izmiješana slova odgovora</span>
      </span>
    </button>
    <button class="atomic-joker-option" id="atomic-joker-reveal" type="button">
      <span class="atomic-joker-option-orb" aria-hidden="true">··</span>
      <span>
        <span class="atomic-joker-option-title" id="atomic-joker-reveal-title">Nema na čemu</span>
        <span class="atomic-joker-option-status" id="atomic-joker-reveal-status">Otkriva gotovo cijeli odgovor</span>
      </span>
    </button>
  </div>

  <div class="atomic-joker-hint" id="atomic-joker-hint" hidden>
    <div class="atomic-joker-hint-title" id="atomic-joker-hint-title"></div>
    <div class="atomic-joker-hint-value" id="atomic-joker-hint-value"></div>
  </div>
</div>


<!-- Lebdeći lokalni profil i statistika igrača -->
<div class="player-fab-wrap" id="player-fab-wrap">
  <button class="player-fab" id="player-fab" type="button" aria-label="Otvori statistiku igrača">
    <span class="player-fab-core" id="player-fab-core">👤</span>
  </button>
  <div class="player-fab-label" id="player-fab-label">Gost</div>
</div>

<div class="player-panel-backdrop" id="player-panel-backdrop"></div>
<aside class="player-panel" id="player-panel" aria-hidden="true">
  <div class="player-panel-header">
    <div class="player-panel-identity">
      <div class="player-panel-avatar-stack">
        <div class="player-panel-avatar" id="player-panel-avatar">👤</div>
        <div class="player-panel-level" id="player-panel-level">Početnik</div>
      </div>
      <div style="min-width:0;">
        <div class="player-panel-name" id="player-panel-name">Gost</div>
        <div class="player-panel-subtitle" id="player-panel-subtitle">Tvoj profil znanja na ovom uređaju</div>
      </div>
    </div>
    <button class="player-panel-close" id="player-panel-close" type="button" aria-label="Zatvori">×</button>
  </div>

      <section class="player-level-card" aria-labelledby="player-level-title">
        <div class="player-section-heading">
          <div>
            <div class="player-section-title" id="player-level-title">Razina znanja</div>
            <div class="player-section-copy" id="player-level-copy">Svaki točan odgovor donosi jedan korak napretka.</div>
          </div>
          <span class="player-section-chip" id="player-level-chip">Početnik</span>
        </div>

        <div class="player-level-current">
          <div class="player-level-name" id="player-level-name">Početnik</div>
          <div class="player-level-points" id="player-level-points">0 točnih odgovora</div>
          <div class="player-level-progress-caption">
            <span id="player-level-progress-label">Napredak do razine Radoznalac</span>
            <strong id="player-level-progress-value">0/20</strong>
          </div>
          <div class="player-level-progress-route">
            <div class="player-level-route-start" id="player-level-route-start" title="Početnik">1</div>
            <div class="player-progress-track"><div class="player-progress-fill" id="player-level-progress-fill"></div></div>
            <div class="player-level-route-next" id="player-level-route-next">Radoznalac</div>
          </div>
          <div class="player-level-remaining" id="player-level-remaining">Još 20 točnih odgovora do sljedeće razine.</div>
        </div>

        <button class="player-levels-toggle" id="player-levels-toggle" type="button" aria-expanded="false" aria-controls="player-levels-details">Pogledaj sve razine</button>
        <div class="player-levels-details" id="player-levels-details">
          <div class="player-levels-details-inner">
            <div class="player-levels-list" id="player-levels-list"></div>
          </div>
        </div>
      </section>

  <div class="player-login-note player-login-note--hero" id="player-login-note" hidden></div>

  <section class="player-knowledge-overview">
    <div class="player-section-heading">
      <div>
        <div class="player-section-title" id="player-overview-title">Pregled znanja</div>
        <div class="player-section-copy" id="player-overview-copy">Svi tvoji odgovori i otkrivena pitanja na jednom mjestu.</div>
      </div>
      <span class="player-section-chip" id="player-overview-chip">Ukupno</span>
    </div>

    <div class="player-overview-grid">
      <div class="player-overview-stat">
        <div class="player-overview-stat-label" id="stat-result-label">Rezultat</div>
        <div class="player-overview-stat-value" id="stat-overall-result">0/0</div>
        <div class="player-stat-sub" id="stat-overall-result-percent">0% uspješnosti</div>
      </div>
      <div class="player-overview-stat">
        <div class="player-overview-stat-label" id="stat-streak-label">Najduži niz točnih</div>
        <div class="player-overview-stat-value" id="stat-longest-streak">0</div>
      </div>
      <div class="player-overview-stat">
        <div class="player-overview-stat-label" id="stat-games-label">Odigrano kvizova</div>
        <div class="player-overview-stat-value" id="stat-games-played">0</div>
      </div>
      <div class="player-overview-stat">
        <div class="player-overview-stat-label" id="stat-discovered-label">Otkrivena pitanja</div>
        <div class="player-overview-stat-value" id="stat-discovered">0</div>
      </div>
    </div>

    <div class="player-knowledge-progress">
      <div class="player-progress-caption">
        <span id="knowledge-progress-label">Otkriveno različitih pitanja</span>
        <strong id="knowledge-progress-value">0/0</strong>
      </div>
      <div class="player-progress-track"><div class="player-progress-fill" id="knowledge-progress-fill"></div></div>
    </div>
  </section>

  <button class="player-achievements-toggle" id="player-achievements-toggle" type="button" aria-expanded="false" aria-controls="player-achievements-details">
    <span class="player-achievements-toggle-main">
      <span class="player-achievements-toggle-title" id="player-achievements-toggle-title">Moja postignuća</span>
      <span class="player-achievements-toggle-subtitle" id="player-achievements-toggle-subtitle">Razina Početnik · otvori razine, rijetke odgovore i krune</span>
    </span>
    <span class="player-achievements-toggle-icon" aria-hidden="true">⌄</span>
  </button>

  <div class="player-achievements-details" id="player-achievements-details">
    <div class="player-achievements-details-inner">

      <section class="player-rare-card" aria-labelledby="player-rare-title">
        <div class="player-section-heading">
          <div>
            <div class="player-section-title" id="player-rare-title">Rijetki odgovori</div>
            <div class="player-section-copy" id="player-rare-copy">Rijetki minerali u zemlji. Rijetki odgovori u glavi.</div>
          </div>
          <span class="player-section-chip" id="player-rare-total">0/131</span>
        </div>
        <div class="player-rare-grid">
          <div class="player-rare-stat player-rare-stat--silver">
            <div class="player-rare-stat-label" id="rare-silver-label">Silver</div>
            <div class="player-rare-stat-value" id="rare-silver-value">0/57</div>
          </div>
          <div class="player-rare-stat player-rare-stat--golden">
            <div class="player-rare-stat-label" id="rare-golden-label">Golden</div>
            <div class="player-rare-stat-value" id="rare-golden-value">0/33</div>
          </div>
          <div class="player-rare-stat player-rare-stat--platinum">
            <div class="player-rare-stat-label" id="rare-platinum-label">Platinum</div>
            <div class="player-rare-stat-value" id="rare-platinum-value">0/17</div>
          </div>
          <div class="player-rare-stat player-rare-stat--legendary">
            <div class="player-rare-stat-label" id="rare-legendary-label">Legendary</div>
            <div class="player-rare-stat-value" id="rare-legendary-value">0/7</div>
          </div>
        </div>
      </section>

      <section class="player-crowns-card" aria-labelledby="player-crowns-title">
        <div class="player-section-heading">
          <div>
            <div class="player-section-title" id="player-crowns-title">Krune postignuća</div>
            <div class="player-section-copy" id="player-crowns-copy">Zaključane krune čekaju u tami. Otključane zasjaju zlatno.</div>
          </div>
          <span class="player-section-chip" id="player-crowns-total">0/0</span>
        </div>
        <div id="achievement-groups"></div>
      </section>

      <section class="achievement-upcoming-card achievement-upcoming-card--collections">
        <div class="player-section-heading">
          <div>
            <div class="player-section-title" id="collection-achievements-title">Kolekcionarska postignuća</div>
            <div class="player-section-copy" id="collection-achievements-copy">Krune povezane s Kviz kolekcijama stižu s tim načinom igre.</div>
          </div>
          <span class="player-section-chip" id="collection-achievements-chip">Uskoro</span>
        </div>
      </section>    </div>
  </div>

  <button class="player-games-toggle" id="player-games-toggle" type="button" aria-expanded="false" aria-controls="player-games-details">
    <span id="player-games-toggle-label">Pregled odigranih kvizova</span>
    <span class="player-games-toggle-icon" aria-hidden="true">⌄</span>
  </button>

  <div class="player-games-details" id="player-games-details">
    <div class="player-games-details-inner">
<section class="player-mode-section player-mode-section--multiplayer">
        <div class="player-section-heading">
          <div>
            <div class="player-section-title" id="profile-multiplayer-title">Multiplayer</div>
            <div class="player-section-copy" id="profile-multiplayer-copy">Tvoja statistika 1 na 1 dvoboja.</div>
          </div>
          <span class="player-section-chip">1 VS 1</span>
        </div>
        <div class="player-mode-stats">
          <div class="player-mode-stat"><div class="player-mode-stat-label" id="multiplayer-games-label">Odigrano</div><div class="player-mode-stat-value" id="multiplayer-games-played">0</div></div>
          <div class="player-mode-stat"><div class="player-mode-stat-label" id="multiplayer-wins-label">Pobjede</div><div class="player-mode-stat-value" id="multiplayer-wins">0</div></div>
          <div class="player-mode-stat"><div class="player-mode-stat-label" id="multiplayer-draws-label">Neriješeno</div><div class="player-mode-stat-value" id="multiplayer-draws">0</div></div>
          <div class="player-mode-stat"><div class="player-mode-stat-label" id="multiplayer-losses-label">Porazi</div><div class="player-mode-stat-value" id="multiplayer-losses">0</div></div>
        </div>
      </section>
      <section class="player-mode-section player-mode-section--blitz">
        <div class="player-section-heading">
          <div>
            <div class="player-section-title" id="profile-blitz-title">Blitz 60s</div>
            <div class="player-section-copy" id="profile-blitz-copy">Poštena usporedba jer svi imaju isto vrijeme.</div>
          </div>
          <span class="player-section-chip">60s</span>
        </div>
        <div class="player-mode-stats">
          <div class="player-mode-stat">
            <div class="player-mode-stat-label" id="blitz-result-label">Ukupni rezultat</div>
            <div class="player-mode-stat-value" id="blitz-total-result">0/0</div>
            <div class="player-stat-sub" id="blitz-total-percent">0% uspješnosti</div>
          </div>
          <div class="player-mode-stat">
            <div class="player-mode-stat-label" id="blitz-record-label">Blitz rekord</div>
            <div class="player-mode-stat-value" id="blitz-best-result">0/0</div>
            <div class="player-stat-sub" id="blitz-best-percent">0% uspješnosti</div>
          </div>
          <div class="player-mode-stat"><div class="player-mode-stat-label" id="blitz-games-label">Odigrano partija</div><div class="player-mode-stat-value" id="blitz-games-played">0</div></div>
          <div class="player-mode-stat"><div class="player-mode-stat-label" id="blitz-streak-label">Najduži niz točnih</div><div class="player-mode-stat-value" id="blitz-longest-streak">0</div></div>
        </div>

      </section>

      <section class="player-mode-section player-mode-section--relax">
        <div class="player-section-heading">
          <div>
            <div class="player-section-title" id="profile-relax-title">Bez vremena</div>
            <div class="player-section-copy" id="profile-relax-copy">Tvoja privatna statistika igre bez vremenskog ograničenja.</div>
          </div>
          <span class="player-section-chip">∞</span>
        </div>
        <div class="player-mode-stats">
          <div class="player-mode-stat">
            <div class="player-mode-stat-label" id="relax-result-label">Ukupni rezultat</div>
            <div class="player-mode-stat-value" id="relax-total-result">0/0</div>
            <div class="player-stat-sub" id="relax-total-percent">0% uspješnosti</div>
          </div>
          <div class="player-mode-stat">
            <div class="player-mode-stat-label" id="relax-best-label">Najbolja partija</div>
            <div class="player-mode-stat-value" id="relax-best-result">0/0</div>
            <div class="player-stat-sub" id="relax-best-percent">0% uspješnosti</div>
          </div>
          <div class="player-mode-stat"><div class="player-mode-stat-label" id="relax-games-label">Odigrano partija</div><div class="player-mode-stat-value" id="relax-games-played">0</div></div>
          <div class="player-mode-stat"><div class="player-mode-stat-label" id="relax-streak-label">Najduži niz točnih</div><div class="player-mode-stat-value" id="relax-longest-streak">0</div></div>
        </div>
      </section>

      <section class="player-mode-section player-mode-section--themed">
        <div class="player-section-heading">
          <div>
            <div class="player-section-title" id="profile-themed-title">Tematski kvizovi</div>
            <div class="player-section-copy" id="profile-themed-copy">Tvoja privatna statistika kvizova po odabranim temama.</div>
          </div>
          <span class="player-section-chip" id="themed-topics-chip">0 tema</span>
        </div>
        <div class="player-mode-stats">
          <div class="player-mode-stat">
            <div class="player-mode-stat-label" id="themed-result-label">Ukupni rezultat</div>
            <div class="player-mode-stat-value" id="themed-total-result">0/0</div>
            <div class="player-stat-sub" id="themed-total-percent">0% uspješnosti</div>
          </div>
          <div class="player-mode-stat">
            <div class="player-mode-stat-label" id="themed-best-label">Najbolja partija</div>
            <div class="player-mode-stat-value" id="themed-best-result">0/0</div>
            <div class="player-stat-sub" id="themed-best-percent">0% uspješnosti</div>
          </div>
          <div class="player-mode-stat"><div class="player-mode-stat-label" id="themed-games-label">Odigrano partija</div><div class="player-mode-stat-value" id="themed-games-played">0</div></div>
          <div class="player-mode-stat"><div class="player-mode-stat-label" id="themed-streak-label">Najduži niz točnih</div><div class="player-mode-stat-value" id="themed-longest-streak">0</div></div>
        </div>
      </section>
        <section class="player-mode-section player-mode-section--daily30">
          <div class="player-section-heading"><div><div class="player-section-title" id="profile-daily30-title">Dnevnih 30</div><div class="player-section-copy" id="profile-daily30-copy">Broje se samo dnevni kvizovi odigrani na dan kada su aktivni.</div></div><span class="player-section-chip">30</span></div>
          <div class="player-mode-stats">
            <div class="player-mode-stat"><div class="player-mode-stat-label" id="daily30-result-label">Ukupni rezultat</div><div class="player-mode-stat-value" id="daily30-total-result">0/0</div><div class="player-stat-sub" id="daily30-total-percent">0% uspješnosti</div></div>
            <div class="player-mode-stat"><div class="player-mode-stat-label" id="daily30-best-label">Najbolja partija</div><div class="player-mode-stat-value" id="daily30-best-result">0/0</div><div class="player-stat-sub" id="daily30-best-percent">0% uspješnosti</div></div>
            <div class="player-mode-stat"><div class="player-mode-stat-label" id="daily30-games-label">Odigrano dana</div><div class="player-mode-stat-value" id="daily30-games-played">0</div></div>
            <div class="player-mode-stat"><div class="player-mode-stat-label" id="daily30-streak-label">Najduži niz točnih</div><div class="player-mode-stat-value" id="daily30-longest-streak">0</div></div>
          </div>
        </section>

      <div id="floating-special-stats"></div>
      <details id="floating-group-history" class="player-mode-section" hidden>
        <summary id="floating-group-history-title" class="player-section-title">Povijest grupnih kvizova</summary>
        <p id="floating-group-history-status" class="player-section-copy" role="status"></p>
        <ul id="floating-group-history-list"></ul>
      </details>
      <section class="player-upcoming-card player-upcoming-card--collections">
        <div class="player-section-heading">
          <div>
            <div class="player-section-title" id="profile-collection-title">Kviz kolekcije</div>
            <div class="player-section-copy" id="profile-collection-copy">Posebni kvizovi od 20 pitanja o jednoj konkretnoj temi.</div>
          </div>
          <span class="player-section-chip" id="profile-collection-chip">Uskoro</span>
        </div>
      </section>

      
    </div>
  </div>
</aside>

<div class="kviz-toast" id="kviz-toast" role="status" aria-live="polite"></div>
`);
(function(){
  "use strict";
  const BASE="kviztogo_player_stats_v1";
  const isAbc=(m)=>m==="abc_blitz"||m==="abc_relax"||m==="abc_themed"||m==="abc";
  const empty=()=>({gamesPlayed:0,totalCorrect:0,totalWrong:0,bestScore:0,bestTotal:0,bestPercent:0,longestStreak:0});

  function statsKeys(){const a=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k===BASE||k.startsWith(BASE+":")))a.push(k);}return a;}
  function currentStats(){
    const keys=statsKeys();
    let best=null,bestTime=-1;
    for(const k of keys){
      try{
        const s=JSON.parse(localStorage.getItem(k)||"null");
        if(!s?.modeStats?.abc)continue;
        const t=Date.parse(s.updatedAt||"")||0;
        if(!best||t>bestTime){best=s;bestTime=t;}
      }catch(_){}
    }
    return best||{modeStats:{abc:empty()}};
  }

  /* Supabase: svi ABC nacini ostaju jedna zasebna kategorija "abc".
     Lokalnu statistiku NE prebrojavamo ovdje: online-kviz.html je vec upisuje
     u ukupnu statistiku i u modeStats.abc, pa bi dodatno brojanje dalo duplikate. */
  const api=window.supabase,prevCreate=api&&typeof api.createClient==="function"?api.createClient:null;
  if(prevCreate&&!prevCreate.__kviztogoAbcUnified){
    const create=function(...args){
      const client=prevCreate.apply(this,args);
      if(!client||typeof client.from!=="function")return client;
      const prevFrom=client.from.bind(client);
      client.from=function(table){
        const b=prevFrom(table);
        if(!b||((table!=="quiz_plays")&&(table!=="quiz_answers")))return b;
        if(typeof b.insert==="function"){
          const prevInsert=b.insert.bind(b);
          b.insert=function(values,options){
            const norm=(row)=>{
              if(!row||typeof row!=="object"||Array.isArray(row)||!isAbc(row.quiz_mode))return row;
              const n={...row,quiz_mode:"abc"};
              if(table==="quiz_answers"){
                const topic=String(n.question_topic||n.selected_theme||"Svaštara").trim()||"Svaštara";
                const raw=String(n.question_text||"").replace(/^ABC\s*·\s*[^·]+\s*·\s*/i,"").trim();
                n.question_type="abc";
                n.question_text=`ABC · ${topic} · ${raw}`;
              }
              return n;
            };
            return prevInsert(Array.isArray(values)?values.map(norm):norm(values),options);
          };
        }
        return b;
      };
      return client;
    };
    create.__kviztogoAbcUnified=true;
    api.createClient=create;
  }

  function signature(){return [document.body.dataset.quizMode,document.body.dataset.quizTopic].join('/')}
  function installOrder(){
    const original=window.pickFromQueueRespectTopicCooldown;
    if(typeof original!=="function"||original.__maxTwoAbcLetters)return;
    let deferred=[],last=null,streak=0,sig=null;
    const key=q=>q&&q.type==="abc"?String(q.correctAnswerKey||"").toUpperCase():"";
    const bad=q=>{const k=key(q);return !!(k&&k===last&&streak>=2);};
    const take=q=>{const k=key(q);if(!k){last=null;streak=0;return q;}if(k===last)streak++;else{last=k;streak=1;}return q;};
    const wrapped=function(){const s=signature();if(s!==sig){deferred=[];last=null;streak=0;sig=s;}for(let i=0;i<deferred.length;i++)if(!bad(deferred[i]))return take(deferred.splice(i,1)[0]);for(let i=0;i<80;i++){const q=original();if(!q)return deferred.length?take(deferred.shift()):q;if(q.type!=="abc"){deferred=[];last=null;streak=0;return q;}if(!bad(q))return take(q);deferred.push(q);}return deferred.length?take(deferred.shift()):original();};
    wrapped.__maxTwoAbcLetters=true;
    window.pickFromQueueRespectTopicCooldown=wrapped;
  }

  function addSection(){
    if(document.getElementById("profile-abc-section"))return;
    const t=document.querySelector(".player-mode-section--themed");if(!t)return;
    const s=document.createElement("section");s.id="profile-abc-section";s.className="player-mode-section player-mode-section--abc";
    s.innerHTML=`<div class="player-section-heading"><div><div class="player-section-title">ABC pitanja</div><div class="player-section-copy">Zasebna statistika svih ABC načina i tematika.</div></div><span class="player-section-chip">A/B/C</span></div><div class="player-mode-stats"><div class="player-mode-stat"><div class="player-mode-stat-label">Ukupni rezultat</div><div class="player-mode-stat-value" id="abc-total-result">0/0</div><div class="player-stat-sub" id="abc-total-percent">0% uspješnosti</div></div><div class="player-mode-stat"><div class="player-mode-stat-label">Najbolja partija</div><div class="player-mode-stat-value" id="abc-best-result">0/0</div><div class="player-stat-sub" id="abc-best-percent">0% uspješnosti</div></div><div class="player-mode-stat"><div class="player-mode-stat-label">Odigrano partija</div><div class="player-mode-stat-value" id="abc-games-played">0</div></div><div class="player-mode-stat"><div class="player-mode-stat-label">Najduži niz točnih</div><div class="player-mode-stat-value" id="abc-longest-streak">0</div></div></div>`;
    t.insertAdjacentElement("afterend",s);
  }
  function renderProfile(){addSection();const a={...empty(),...(currentStats().modeStats.abc||{})},total=a.totalCorrect+a.totalWrong,p=total?Math.round(a.totalCorrect*100/total):0;const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};set("abc-total-result",`${a.totalCorrect}/${total}`);set("abc-total-percent",`${p}% uspješnosti`);set("abc-best-result",`${a.bestScore}/${a.bestTotal}`);set("abc-best-percent",`${Math.round(a.bestPercent||0)}% uspješnosti`);set("abc-games-played",String(a.gamesPlayed));set("abc-longest-streak",String(a.longestStreak));}

  function addScrollSection(){
    if(document.getElementById("profile-scroll-section"))return;
    addSection();
    const abc=document.getElementById("profile-abc-section");if(!abc)return;
    const s=document.createElement("section");s.id="profile-scroll-section";s.className="player-mode-section player-mode-section--scroll";
    s.innerHTML=`<div class="player-section-heading"><div><div class="player-section-title">Scrollanjem do znanja</div><div class="player-section-copy">Zasebna statistika Scroll igre. Broje se samo pitanja na koja si odgovorio.</div></div><span class="player-section-chip">SCROLL</span></div><div class="player-mode-stats"><div class="player-mode-stat"><div class="player-mode-stat-label">Ukupni rezultat</div><div class="player-mode-stat-value" id="scroll-total-result">0/0</div><div class="player-stat-sub" id="scroll-total-percent">0% uspješnosti</div></div><div class="player-mode-stat"><div class="player-mode-stat-label">Najbolja partija</div><div class="player-mode-stat-value" id="scroll-best-result">0/0</div><div class="player-stat-sub" id="scroll-best-percent">0% uspješnosti</div></div><div class="player-mode-stat"><div class="player-mode-stat-label">Odigrano partija</div><div class="player-mode-stat-value" id="scroll-games-played">0</div></div><div class="player-mode-stat"><div class="player-mode-stat-label">Najduži niz točnih</div><div class="player-mode-stat-value" id="scroll-longest-streak">0</div></div></div>`;
    abc.insertAdjacentElement("afterend",s);
  }
  function renderScrollProfile(){
    addScrollSection();const a={...empty(),...(currentStats().modeStats?.scroll||{})},total=a.totalCorrect+a.totalWrong,p=total?Math.round(a.totalCorrect*100/total):0;
    const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
    set("scroll-total-result",`${a.totalCorrect}/${total}`);set("scroll-total-percent",`${p}% uspješnosti`);set("scroll-best-result",`${a.bestScore}/${a.bestTotal}`);set("scroll-best-percent",`${Math.round(a.bestPercent||0)}% uspješnosti`);set("scroll-games-played",String(a.gamesPlayed));set("scroll-longest-streak",String(a.longestStreak));
  }

  /* Dodatne ABC krune idu U postojecu grupu "Odigrane ABC partije",
     istim karticama, SVG krunom i stilom kao sve ostale krune. */
  function mergeAbcCrowns(){
    const container=document.getElementById("achievement-groups");if(!container)return;
    const sections=[...container.querySelectorAll(".achievement-group")];
    const section=sections.find(s=>/Odigrane ABC partije|ABC games played/i.test(s.querySelector(".achievement-group-title span")?.textContent||""));
    if(!section)return;
    const grid=section.querySelector(".achievement-crown-grid");if(!grid)return;
    grid.querySelectorAll('[data-abc-extra-crown="1"]').forEach(e=>e.remove());
    const a={...empty(),...(currentStats().modeStats.abc||{})};
    const sample=grid.querySelector(".achievement-crown-card");
    const crownHtml=sample?.querySelector(".achievement-crown-wrap")?.innerHTML||"👑";
    const extras=[
      ["ABC 100","Skupi 100 točnih ABC odgovora",a.totalCorrect,100],
      ["ABC 500","Skupi 500 točnih ABC odgovora",a.totalCorrect,500],
      ["ABC niz 20","Pogodi 20 ABC pitanja zaredom",a.longestStreak,20]
    ];
    extras.forEach(([title,condition,current,target])=>{
      const unlocked=Number(current)>=target;
      const card=document.createElement("article");
      card.className=`achievement-crown-card ${unlocked?"unlocked":"locked"}`;
      card.dataset.abcExtraCrown="1";
      card.innerHTML=`<div class="achievement-crown-wrap">${crownHtml}</div><div class="achievement-crown-title">${title}</div><div class="achievement-crown-condition">${condition}</div><div class="achievement-crown-progress">${unlocked?"Otključano":`${Math.min(Number(current)||0,target)}/${target}`}</div>`;
      grid.appendChild(card);
    });
    const count=section.querySelector(".achievement-group-count");
    if(count){const cards=[...grid.querySelectorAll(".achievement-crown-card")];count.textContent=`${cards.filter(c=>c.classList.contains("unlocked")).length}/${cards.length}`;}
  }

  function history(){const l=document.getElementById('history-list');if(!l)return;const show=()=>{if(l.children.length){document.body.classList.add('quiz-results-visible');const s=l.closest('.sidebar-card');if(s)s.style.display='flex';}};new MutationObserver(show).observe(l,{childList:true});show();}
  function refreshAbcProfile(){renderProfile();renderScrollProfile();mergeAbcCrowns();}
  function init(){
    installOrder();refreshAbcProfile();history();
    const c=document.getElementById('achievement-groups');
    if(c)new MutationObserver(refreshAbcProfile).observe(c,{childList:true,subtree:false});
    /* localStorage se u istom tabu ne javlja kroz storage event.
       Zato osvjezi ABC profil nakon svake promjene statistike i dok je profil otvoren. */
    let lastSnapshot="";
    window.setInterval(()=>{
      const s=currentStats();
      const a=s?.modeStats?.abc||{},scroll=s?.modeStats?.scroll||{};
      const snapshot=JSON.stringify([a.gamesPlayed,a.totalCorrect,a.totalWrong,a.bestScore,a.bestTotal,a.bestPercent,a.longestStreak,scroll.gamesPlayed,scroll.totalCorrect,scroll.totalWrong,scroll.bestScore,scroll.bestTotal,scroll.bestPercent,scroll.longestStreak,s?.updatedAt||""]);
      if(snapshot!==lastSnapshot){lastSnapshot=snapshot;refreshAbcProfile();}
    },500);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(init,0),{once:true});else setTimeout(init,0);
})();
(function ensureAbcAnswerOptionsInline(){
  const run=()=>{
    if (document.getElementById("abc-answer-options")) return;
    const answerRow=document.querySelector(".answer-wrap .answer-input-row");
    if (!answerRow) return;
    const container=document.createElement("div");
    container.className="abc-answer-options";
    container.id="abc-answer-options";
    answerRow.insertAdjacentElement("afterend",container);
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",run,{once:true}); else run();
})();
