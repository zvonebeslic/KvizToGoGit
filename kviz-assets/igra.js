const KTG_GAME_SCRIPT = document.currentScript?.src || new URL("kviz-assets/igra.js", document.baseURI).href;
const SUPABASE_URL = "https://hssfjguysejbosvholqu.supabase.co";
const SUPABASE_KEY = "sb_publishable_1wlZVov1csReXuZEgcuInA_7F7_gzIy";

const supabaseClient =
  window.supabase && typeof window.supabase.createClient === "function"
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;

if (!supabaseClient) {
  console.warn("Supabase se nije učitao. Kviz će raditi bez statistike, glasanja i slanja primjedbi.");
}

  
/*
// Zaštita stranice - potrebna prijava
(async () => {
  const { data: { session } } = await supabaseClient.auth.getSession();

  if (!session) {
    const returnPage = "online-kviz.html";
    localStorage.setItem("kviztogo_after_login", returnPage);
    window.location.replace(`login.html?redirect=${encodeURIComponent(returnPage)}`);
    return;
  }
})();
*/

/* ------------------ LANGUAGE ------------------ */
  const pageTitleHR = document.title;
  const LANG_KEY = "kviztogo_lang";
  let currentLang = localStorage.getItem(LANG_KEY) || "hr";

  const I18N = {
    hr: {
      pageTitle: "Kviz pitanja i online kviz | KvizToGo",
      backMap: "← Natrag",
      brandHome: "KvizToGo početna",
      languagePicker: "Odabir jezika",
      profile: "Moj profil",
      heroTitle: "Kviz pitanja i online kviz",
      heroSubtitle: "Odgovaraj na tisuće kviz pitanja iz raznih tema. Odaberi Blitz 60 sekundi, tematski kviz ili opuštenu igru bez vremenskog ograničenja.",
      modeDailyLabel: "Dnevnih 30",
      modeDailyDesc: "Svaki dan isti set za sve igrače",
      dailyPlayToday: "Igraj današnji",
      dailyPlayPast: "Odigraj prošle kvizove",
      dailyNameTitle: "Kako želiš da piše na ljestvici?",
      dailyNameCopy: "Bez računa i prijave — ime vrijedi samo na ovom uređaju. Ime mora imati 3–20 znakova i smije sadržavati samo slova i brojeve.",
      dailyNameSave: "Spremi",
      dailyNameEdit: "Promijeni ime na ljestvici",
      dailyNamePlaceholder: "Tvoje ime", previousMonth: "Prethodni mjesec", nextMonth: "Sljedeći mjesec", weekdayMon: "PO", weekdayTue: "UT", weekdayWed: "SR", weekdayThu: "ČE", weekdayFri: "PE", weekdaySat: "SU", weekdaySun: "NE",
      modeBlitzLabel: "Blitz 60s", storytellingLabel: "Storytelling",
      modeBlitzDesc: "jedno pitanje za drugim (igraj s prijateljima)",
      modeRelaxLabel: "Bez vremena",
      modeRelaxDesc: "Nasumična pitanja (igraj do besvijesti)",
      abcMenuLabel: "ABC pitanja",
      abcRelaxLabel: "Bezvremenski",
      abcThemesLabel: "Tematike",
      abcMenuHint: "",
      scrollModeLabel: "Scrollanjem do Znanja", scrollAll: "Beskrajni niz", scroll50: "Nasumičnih 50", scrollUsPresidents: "Američki predsjednici", scrollRome: "Antički Rim", scrollFilm: "Film", scrollFlora: "Flora i fauna", scrollGaming: "Gaming", scrollMusic: "Glazba", scrollLiterature: "Književnost", scrollArt: "Umjetnost", scrollSeafarers: "Moreplovci", scrollFootball: "Nogomet", scrollSport: "Sport", scrollGeography: "Zemljopis", scrollScience: "Znanost", scrollBrands: "Brendovi", scrollShowbiz: "Showbiz",
      themedBtn: "Tematski kvizovi",
      themePrefix: "Tema:",
      themedHint: "U tematskom kvizu dobivaš <strong>samo pitanja odabrane teme</strong>. U ostalim vrstama sve teme se i dalje mogu pojavljivati normalno.",
      howTitle: "Kako funkcionira?",
      how1: "Odaberi vrstu (Blitz 60s ili Bez vremena).",
      how2: "U kvizu s odbrojavanjem vrijeme se jednom kratko pauzira kad kreneš pisati odgovor (jer je brže izgovoriti nego napisati), kako bi bilo što realističnije usmenom odgovaranju.",
      how3: "Svaki odgovor označava se zeleno/crveno i bilježi u povijest pitanja.",
      how4: "Možeš preskočiti pitanje ako ne znaš odgovor.",
      how5: "Kad vrijeme istekne, završavaš taj kviz i možeš odabrati te pokrenuti novi.",
      how6: "Sustav je napravljen da prizna neke pravopisne greške pa čak i da prizna odgovore približno onome kako se izgovaraju ali svakako je poželjno biti što točniji pravom odgovoru. Također, najbolje je izbjegavati kratice.",
      how7: "Tematski kvizovi nemaju blitz opciju.",
      how8: "Kod svakog pitanja se nalazi gumb za pohvalu/kritiku, ako uočite grešku ili netočnost, ljubazno vas molimo da javite pa da ispravimo.",
      how9: "Nakon što utipkate odgovor, potvrđujete ga tako što kliknete na bijelu kvačicu sa zelenom pozadinom.",
      how10: "Dnevnih 30 je vrsta kviza u kojoj svi igrači dobivaju ista pitanja istim redoslijedom. Ljestvica prikazuje rezultate svih igrača i rangira ih, a svoj rezultat po želji možete sakriti. U službeni rezultat i ljestvicu računa se samo kviz odigran na dan kada je aktualan, dok prošle kvizove možete igrati, ali se njihovi rezultati ne ubrajaju na ljestvicu.",
      howAiNote: "Ovaj sustav gradimo kao pametan AI, još uvijek ga razvijamo, te ako je sustav pogrešno prepoznao vaš točan odgovor kao netočan, ne brinite previše, najbitnije je da ste znali.",
      readMore: "Pročitaj više",
      readLess: "Prikaži manje",
      timeLabel: "Vrijeme",
      questionLabel: "Pitanje:",
      initialQuestion: "Klikni <strong>“Kreni s kvizom”</strong> ispod kako bi započeo igru.",
      startBtn: "Kreni s kvizom",
      quizInProgress: "Kviz u tijeku",
      answerPlaceholder: "Upiši svoj odgovor...",
      submitAnswer: "Potvrdi odgovor",
      skipBtn: "Preskoči pitanje",
      resetBtn: "Reset kviza",
      resultsTitle: "Rezultati & povijest", leaderboardTitle: "🏆 Ljestvica znanja", leaderboardTypeAria: "Vrsta ljestvice", leaderboardPeriodAria: "Razdoblje ljestvice", leaderboardFull: "Prikaži cijelu ljestvicu",
      correctPlural: "točnih",
      success: "uspješnosti",
      support: "Podrška",
      legal: "Legalno",
      footerCopy: "Kviz pitanja, online kvizovi i karta pub kvizova.",
      quizDailyTitle: "Dnevnih 30",
      quizDailySubtitle: "30 istih pitanja za sve igrače",
      dailyQuestionProgress: "Pitanje {current}/30",
      quizBlitzTitle: "Blitz kviz",
      quizBlitzSubtitle: "Brza pitanja u 60 sekundi",
      quizStoryTitle: "Story kviz",
      quizStorySubtitle: "Duže priče i pitanja u 90 sekundi",
      quizThemedTitle: "Tematski kviz",
      chooseTheme: "Odaberi temu",
      quizRelaxTitle: "Bezvremenski kviz",
      quizRelaxSubtitle: "Opušteni mix pitanja bez ograničenja",
      quizAbcBlitzTitle: "ABC Blitz kviz",
      quizAbcBlitzSubtitle: "Odaberi A, B ili C u 60 sekundi",
      quizAbcRelaxTitle: "ABC bezvremenski kviz",
      quizAbcRelaxSubtitle: "Odaberi A, B ili C bez vremenskog ograničenja",
      quizAbcThemedTitle: "ABC tematski kviz",
      typeDash: "Tip: —",
      typeDaily: "Tip: Dnevnih 30",
      typeBlitz: "Tip: Blitz",
      typeAbc: "Tip: ABC",
      emptyQuestion: "(prazno pitanje)",
      visualAlt: "Vizualna pomoć za pitanje",
      correct: "Točno! ✅",
      accepted: "Prihvaćeno (≈) ✅",
      incorrect: "Netočno. ❌",
      questionFallback: "(pitanje)",
      noAnswer: "(nema odgovora)",
      emptyAnswer: "(prazno)",
      skipped: "Preskočeno",
      correctAnswer: "Točan odgovor:",
      yourAnswer: "Tvoj odgovor:",
      acceptedShort: "Prihvaćeno",
      correctShort: "Točno",
      incorrectShort: "Netočno",
      perfectAnswer: "100% točno:",
      feedbackBtn: "Pohvale/primjedbe",
      feedbackTitle: "Pronašli ste grešku ili možete poboljšati pitanje? Pišite nam ovdje.",
      feedbackPlaceholder: "Napiši primjedbu, ispravak ili prijedlog...",
      feedbackSend: "Pošalji",
      feedbackNote: "Poruka će biti poslana izravno KvizToGo timu.",
      feedbackSubject: "Pohvale/primjedbe za kviz pitanje",
      feedbackQuestion: "Pitanje:",
      feedbackCorrect: "Točan odgovor:",
      feedbackMessage: "Moja poruka:",
      resetMessage: "Kviz je resetiran. Odaberi način igre i klikni <strong>„Kreni s kvizom”</strong>.",
      themeSvastara: "Svaštara kviz",
      themeHarry: "Harry Potter kviz", themeLotr: "L.O.T.R. kviz", themePirates: "Pirati s Kariba kviz", themeCroatia: "Volim Hrvatsku kviz", themeBih: "Volim BiH kviz", themeSerbia: "Volim Srbiju kviz", themeGreece: "Antička Grčka kviz", themeEgypt: "Antički Egipat kviz", themeRome: "Antički Rim kviz", themeUsPresidents: "Američki predsjednici kviz", themeGeography: "Zemljopis kviz", themeFootball: "Nogomet kviz", themeFloraFauna: "FloraFauna kviz", themeFilm: "Film kviz", themeScience: "Znanost kviz", themeMusic: "Glazba kviz", themeLiterature: "Književnost kviz", themeArt: "Umjetnost kviz", themeHistory: "Povijest kviz", themeGaming: "Svijet Gaminga", themeMoreplovci: "Moreplovci", themeSport: "Sport kviz", themeBrendovi: "Brendovi kviz", themeShowbiz: "Showbiz kviz",
      freePubKicker: "KVIZTOGO SPECIAL", freePubTitle: "Kompletni pub kvizovi", freePubDesc: "Vol. 1 i Vol. 2 · Igraj sam ili na velikom ekranu s ekipom", collectionsBtn: "Kviz kolekcije", previewLabel: "Pregled", multiplayerBtn: "Multiplayer", multiplayerDesc: "Igraj protiv prijatelja ili drugih kvizaša", playNow: "IGRAJ", comingSoon: "Uskoro", collectionsKicker: "Kolekcionar znanja", collectionsFeatureTitle: "Kviz kolekcije", collectionsFeatureText: "Posebni kvizovi od 20 pitanja o jednoj konkretnoj temi. Svima dolaze ista pitanja istim redoslijedom, a završeni kvizovi ostaju u tvojoj kolekciji.", viewCollection: "Pogledaj kolekciju"
    },
    en: {
      pageTitle: "Quiz Questions – Free Online Quiz | KvizToGo",
      backMap: "← Back",
      brandHome: "KvizToGo home",
      languagePicker: "Language picker",
      profile: "My profile",
      heroTitle: "Quiz questions and online quiz",
      heroSubtitle: "Answer thousands of quiz questions across many topics. Choose Blitz 60 seconds, a themed quiz or a relaxed game with no time limit.",
      modeDailyLabel: "Daily 30",
      modeDailyDesc: "The same daily set for every player",
      dailyPlayToday: "Play today's quiz",
      dailyPlayPast: "Play past quizzes",
      dailyNameTitle: "What name should appear on the leaderboard?",
      dailyNameCopy: "No account or sign-in — the name stays on this device. Use 3–20 characters, letters and numbers only.",
      dailyNameSave: "Save",
      dailyNameEdit: "Change leaderboard name",
      dailyNamePlaceholder: "Your name", previousMonth: "Previous month", nextMonth: "Next month", weekdayMon: "MON", weekdayTue: "TUE", weekdayWed: "WED", weekdayThu: "THU", weekdayFri: "FRI", weekdaySat: "SAT", weekdaySun: "SUN",
      modeBlitzLabel: "Blitz 60s", storytellingLabel: "Storytelling",
      modeBlitzDesc: "one question after another (play with friends)",
      modeRelaxLabel: "No timer",
      modeRelaxDesc: "Random questions (play as long as you want)",
      abcMenuLabel: "ABC questions",
      abcRelaxLabel: "Timeless",
      abcThemesLabel: "Topics",
      abcMenuHint: "Choose answer A, B or C. Mixed modes also include extra questions that are not separate topics.",
      scrollModeLabel: "Scroll to Knowledge", scrollAll: "Endless stream", scroll50: "Random 50", scrollUsPresidents: "U.S. Presidents", scrollRome: "Ancient Rome", scrollFilm: "Film", scrollFlora: "Flora & Fauna", scrollGaming: "Gaming", scrollMusic: "Music", scrollLiterature: "Literature", scrollArt: "Art", scrollSeafarers: "Seafarers", scrollFootball: "Football", scrollSport: "Sport", scrollGeography: "Geography", scrollScience: "Science", scrollBrands: "Brands", scrollShowbiz: "Showbiz",
      themedBtn: "Themed quizzes",
      themePrefix: "Theme:",
      themedHint: "In a themed quiz you get <strong>only questions from the selected theme</strong>. In other modes, all themes can still appear normally.",
      howTitle: "How does it work?",
      how1: "Choose a mode (Blitz 60s or No timer).",
      how2: "In timed quizzes, the timer pauses briefly once when you start typing an answer (because speaking is faster than writing), making it feel closer to answering out loud.",
      how3: "Every answer is marked green/red and saved in the question history.",
      how4: "You can skip a question if you do not know the answer.",
      how5: "When time runs out, that quiz ends and you can choose and start a new one.",
      how6: "The system is built to accept some spelling mistakes and even answers close to how they are pronounced, but it is still best to be as close as possible to the correct answer. It is also best to avoid abbreviations.",
      how7: "Themed quizzes do not have a blitz option.",
      how8: "Each question has a praise/feedback button. If you notice an error or inaccuracy, please let us know so we can fix it.",
      how9: "After typing your answer, confirm it by clicking the white checkmark on the green background.",
      how10: "Daily 30 is a quiz mode in which every player gets the same questions in the same order. The leaderboard shows and ranks players' results, and you can hide your own result if you wish. Only a quiz played on the day it is active counts as an official result and toward the leaderboard. You can still play past Daily 30 quizzes, but those results do not count toward the leaderboard.",
      howAiNote: "We are building this system as a smart AI and it is still under development. If it mistakenly marks your correct answer as incorrect, do not worry too much. The most important thing is that you knew the answer.",
      readMore: "Read more",
      readLess: "Show less",
      timeLabel: "Time",
      questionLabel: "Question:",
      initialQuestion: "Click <strong>“Start quiz”</strong> below to begin the game.",
      startBtn: "Start quiz",
      quizInProgress: "Quiz in progress",
      answerPlaceholder: "Type your answer...",
      submitAnswer: "Submit answer",
      skipBtn: "Skip question",
      resetBtn: "Reset quiz",
      resultsTitle: "Results & history", leaderboardTitle: "🏆 Knowledge leaderboard", leaderboardTypeAria: "Leaderboard type", leaderboardPeriodAria: "Leaderboard period", leaderboardFull: "View full leaderboard",
      correctPlural: "correct",
      success: "success rate",
      support: "Support",
      legal: "Legal",
      footerCopy: "Quiz questions, online quizzes and a pub quiz map.",
      quizDailyTitle: "Daily 30",
      quizDailySubtitle: "The same 30 questions for every player",
      dailyQuestionProgress: "Question {current}/30",
      quizBlitzTitle: "Blitz quiz",
      quizBlitzSubtitle: "Fast questions in 60 seconds",
      quizStoryTitle: "Story quiz",
      quizStorySubtitle: "Longer stories and questions in 90 seconds",
      quizThemedTitle: "Themed quiz",
      chooseTheme: "Choose a theme",
      quizRelaxTitle: "Timeless quiz",
      quizRelaxSubtitle: "Relaxed question mix with no time limit",
      quizAbcBlitzTitle: "ABC Blitz quiz",
      quizAbcBlitzSubtitle: "Choose A, B or C in 60 seconds",
      quizAbcRelaxTitle: "ABC timeless quiz",
      quizAbcRelaxSubtitle: "Choose A, B or C with no time limit",
      quizAbcThemedTitle: "ABC themed quiz",
      typeDash: "Type: —",
      typeDaily: "Type: Daily 30",
      typeBlitz: "Type: Blitz",
      typeAbc: "Type: ABC",
      emptyQuestion: "(empty question)",
      visualAlt: "Visual hint for the question",
      correct: "Correct! ✅",
      accepted: "Accepted (≈) ✅",
      incorrect: "Incorrect. ❌",
      questionFallback: "(question)",
      noAnswer: "(no answer)",
      emptyAnswer: "(empty)",
      skipped: "Skipped",
      correctAnswer: "Correct answer:",
      yourAnswer: "Your answer:",
      acceptedShort: "Accepted",
      correctShort: "Correct",
      incorrectShort: "Incorrect",
      perfectAnswer: "100% correct:",
      feedbackBtn: "Praise/feedback",
      feedbackTitle: "Found an error or know how to improve the question? Write to us here.",
      feedbackPlaceholder: "Write a comment, correction, or suggestion...",
      feedbackSend: "Send",
      feedbackNote: "Your message will be sent directly to the KvizToGo team.",
      feedbackSubject: "Praise/feedback for a quiz question",
      feedbackQuestion: "Question:",
      feedbackCorrect: "Correct answer:",
      feedbackMessage: "My message:",
      resetMessage: "The quiz has been reset. Choose a game mode and click <strong>“Start quiz”</strong>.",
      themeSvastara: "Miscellaneous quiz",
      themeHarry: "Harry Potter quiz", themeLotr: "L.O.T.R. quiz", themePirates: "Pirates of the Caribbean quiz", themeCroatia: "I Love Croatia quiz", themeBih: "I Love BiH quiz", themeSerbia: "I Love Serbia quiz", themeGreece: "Ancient Greece quiz", themeEgypt: "Ancient Egypt quiz", themeRome: "Ancient Rome quiz", themeUsPresidents: "U.S. Presidents quiz", themeGeography: "Geography quiz", themeFootball: "Football quiz", themeFloraFauna: "Flora & Fauna quiz", themeFilm: "Film quiz", themeScience: "Science quiz", themeMusic: "Music quiz", themeLiterature: "Literature quiz", themeArt: "Art quiz", themeHistory: "History quiz", themeGaming: "World of Gaming", themeMoreplovci: "Seafarers", themeSport: "Sport quiz", themeBrendovi: "Brands quiz", themeShowbiz: "Showbiz quiz",
      freePubKicker: "KVIZTOGO SPECIAL", freePubTitle: "Complete pub quizzes", freePubDesc: "Vol. 1 and Vol. 2 · Play solo or on the big screen with friends", collectionsBtn: "Quiz Collections", previewLabel: "Preview", multiplayerBtn: "Multiplayer", multiplayerDesc: "Play against friends or other quiz players", playNow: "PLAY", comingSoon: "Coming soon", collectionsKicker: "Knowledge collector", collectionsFeatureTitle: "Quiz Collections", collectionsFeatureText: "Special 20-question quizzes about one specific subject. Everyone gets the same questions in the same order, and completed quizzes stay in your collection.", viewCollection: "View collection"
    }
  };

  function tr(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.hr[key] || key;
  }

  function setStartButtonState(inProgress) {
    const btnStart = document.getElementById("btn-start");
    if (btnStart) {
      btnStart.textContent = tr(inProgress ? "quizInProgress" : "startBtn");
      btnStart.disabled = Boolean(inProgress) || !gameReady;
      btnStart.dataset.quizState = inProgress ? "running" : "ready";
    }

    // Lebdeći profil ne prikazuje se dok je kviz aktivan, ali pamti točnu poziciju.
    const playerFabWrap = document.getElementById("player-fab-wrap");
    if (playerFabWrap) {
      if (inProgress) {
        const rect = playerFabWrap.getBoundingClientRect();
        playerFabWrap.dataset.hiddenLeft = String(rect.left);
        playerFabWrap.dataset.hiddenTop = String(rect.top);
        playerFabWrap.style.display = "none";
      } else {
        playerFabWrap.style.display = "flex";
        const savedLeft = Number(playerFabWrap.dataset.hiddenLeft);
        const savedTop = Number(playerFabWrap.dataset.hiddenTop);
        if (playerFabWrap.classList.contains("moved") && Number.isFinite(savedLeft) && Number.isFinite(savedTop)) {
          playerFabWrap.style.left = savedLeft + "px";
          playerFabWrap.style.top = savedTop + "px";
          playerFabWrap.style.right = "auto";
          playerFabWrap.style.bottom = "auto";
        }
      }
    }
    if (inProgress) closePlayerPanel();
  }

  function refreshDynamicLanguageText() {
    const isEnglish = currentLang === "en";

    const leaderboardTitle = document.getElementById("leaderboard-preview-title");
    if (leaderboardTitle) leaderboardTitle.textContent = isEnglish ? "🏆 Knowledge leaderboard" : "🏆 Ljestvica znanja";

    const leaderboardSectionTabs = document.querySelector(".leaderboard-section-tabs");
    if (leaderboardSectionTabs) leaderboardSectionTabs.setAttribute("aria-label", isEnglish ? "Leaderboard type" : "Vrsta ljestvice");
    const leaderboardMainTab = document.querySelector(".leaderboard-section-tab.active");
    if (leaderboardMainTab) leaderboardMainTab.textContent = isEnglish ? "Daily 30" : "Dnevnih 30";
    const leaderboardSoon = document.querySelector(".leaderboard-section-tab--soon small");
    if (leaderboardSoon) leaderboardSoon.textContent = isEnglish ? "Soon" : "Uskoro";
    const leaderboardPeriodTabs = document.querySelector(".leaderboard-tabs");
    if (leaderboardPeriodTabs) leaderboardPeriodTabs.setAttribute("aria-label", isEnglish ? "Leaderboard period" : "Razdoblje ljestvice");

    const dailyCountdown = document.querySelector(".daily30-countdown");
    if (dailyCountdown) dailyCountdown.setAttribute("aria-label", isEnglish ? "Time until the next quiz" : "Vrijeme do idućeg kviza");
    const dailyPanel = document.getElementById("daily30-panel");
    if (dailyPanel) dailyPanel.setAttribute("aria-label", isEnglish ? "Daily 30" : "Dnevnih 30");
    const dailyPrev = document.getElementById("daily30-month-prev");
    if (dailyPrev) dailyPrev.setAttribute("aria-label", isEnglish ? "Previous month" : "Prethodni mjesec");
    const dailyNext = document.getElementById("daily30-month-next");
    if (dailyNext) dailyNext.setAttribute("aria-label", isEnglish ? "Next month" : "Sljedeći mjesec");
    const weekdayLabels = isEnglish ? ["MO","TU","WE","TH","FR","SA","SU"] : ["PO","UT","SR","ČE","PE","SU","NE"];
    document.querySelectorAll(".daily30-weekdays span").forEach((el, index) => {
      if (weekdayLabels[index]) el.textContent = weekdayLabels[index];
    });
    const dailyNameInput = document.getElementById("daily30-name-input");
    if (dailyNameInput) dailyNameInput.placeholder = isEnglish ? "Your name" : "Tvoje ime";

    const leaderboardVisibilityTitle = document.querySelector(".leaderboard-visibility-title");
    if (leaderboardVisibilityTitle) leaderboardVisibilityTitle.textContent = isEnglish ? "Show me on the leaderboard" : "Prikaži me na ljestvici";
    const leaderboardVisibilityNote = document.querySelector(".leaderboard-visibility-note");
    if (leaderboardVisibilityNote) leaderboardVisibilityNote.textContent = isEnglish ? "Your result stays saved when hidden." : "Rezultat ostaje spremljen i kad si skriven.";

    const btnStart = document.getElementById("btn-start");
    if (btnStart) setStartButtonState(btnStart.dataset.quizState === "running");

    const questionTextEl = document.getElementById("question-text");
    if (questionTextEl && questionTextEl.dataset.messageKey) {
      questionTextEl.innerHTML = tr(questionTextEl.dataset.messageKey);
    }

    const howCard = document.getElementById("how-card");
    const howToggleBtn = document.getElementById("how-toggle-btn");
    if (howCard && howToggleBtn) {
      howToggleBtn.textContent = tr(howCard.classList.contains("expanded") ? "readLess" : "readMore");
    }
  }

  function syncLanguageFlag() {
    const flagBtn = document.getElementById("language-cycle-btn");
    if (!flagBtn) return;
    flagBtn.setAttribute("data-current-lang", currentLang);
    flagBtn.setAttribute(
      "aria-label",
      currentLang === "hr" ? "Promijeni jezik na engleski" : "Switch language to Croatian"
    );
  }

  function applyLanguage(lang) {
    currentLang = lang === "en" ? "en" : "hr";
    localStorage.setItem(LANG_KEY, currentLang);
    document.documentElement.lang = currentLang;
    document.title = currentLang === "en" ? (document.body.dataset.titleEn || pageTitleHR) : pageTitleHR;
    document.querySelectorAll("[data-label-en]").forEach(el => {
      if (!el.hasAttribute("data-label-hr")) el.dataset.labelHr = el.textContent;
      el.textContent = currentLang === "en" ? el.dataset.labelEn : el.dataset.labelHr;
    });

    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = tr(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = tr(el.dataset.i18nHtml); });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => { el.placeholder = tr(el.dataset.i18nPlaceholder); });
    document.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = tr(el.dataset.i18nTitle); });
    document.querySelectorAll("[data-i18n-aria-label]").forEach(el => { el.setAttribute("aria-label", tr(el.dataset.i18nAriaLabel)); });
    syncLanguageFlag();

    updateModeLabel();
    updateScoreUI();
    refreshDynamicLanguageText();
    if (typeof refreshPlayerExperienceLanguage === "function") refreshPlayerExperienceLanguage();
    window.KvizDaily30?.afterLanguageChange?.();
    window.KvizLeaderboards?.refreshAll?.();
    if (!currentQuestion) {
      const typeLabelEl = document.getElementById("question-type-label");
      if (typeLabelEl) typeLabelEl.textContent = tr("typeDash");
    }
  }

  function initHowToggle() {
    const howCard = document.getElementById("how-card");
    const howToggleBtn = document.getElementById("how-toggle-btn");
    if (!howCard || !howToggleBtn) return;

    howToggleBtn.addEventListener("click", () => {
      const expanded = howCard.classList.toggle("expanded");
      howToggleBtn.setAttribute("aria-expanded", expanded ? "true" : "false");
      howToggleBtn.textContent = tr(expanded ? "readLess" : "readMore");
    });
  }

  function initLanguageSwitch() {
    const flagBtn = document.getElementById("language-cycle-btn");
    if (flagBtn) {
      flagBtn.addEventListener("click", () => {
        applyLanguage(currentLang === "hr" ? "en" : "hr");
      });
    }
    applyLanguage(currentLang);
  }

  /* ------------------ GLOBAL STATE ------------------ */

  // Posebna pitanja mogu u JSON-u imati: "rarity": "silver" | "gold"/"golden" | "platinum" | "legendary".
  // Oznaka ne mijenja redoslijed, bodovanje ni provjeru odgovora; samo vizual i lokalnu kolekciju točnih odgovora.
  const ABC_SOURCE_CONFIG = [
    { key: "questions-blitz", url: "ABC pitanja/questions-blitz.json", topic: null },
    { key: "svastara", url: "ABC pitanja/Svastara.json", topic: null },
    { key: "anticki-rim", url: "ABC pitanja/AntickiRim.json", topic: "AntickiRim" },
    { key: "americki-predsjednici", url: "ABC pitanja/AmerickiPredsjednici.json", topic: "AmerickiPredsjednici" },
    { key: "zemljopis", url: "ABC pitanja/Zemljopis.json", topic: "Zemljopis" },
    { key: "nogomet", url: "ABC pitanja/Nogomet.json", topic: "Nogomet" },
    { key: "flora-fauna", url: "ABC pitanja/FloraFauna.json", topic: "FloraFauna" },
    { key: "film", url: "ABC pitanja/Film.json", topic: "Film" },
    { key: "znanost", url: "ABC pitanja/Znanost.json", topic: "Znanost" },
    { key: "glazba", url: "ABC pitanja/Glazba.json", topic: "Glazba" },
    { key: "knjizevnost", url: "ABC pitanja/Knjizevnost.json", topic: "Knjizevnost" },
    { key: "umjetnost", url: "ABC pitanja/Umjetnost.json", topic: "Umjetnost" },
    { key: "povijest", url: "ABC pitanja/povijest.json", topic: "Povijest" },
    { key: "gaming", url: "ABC pitanja/Gaming.json", topic: "Gaming" },
    { key: "moreplovci", url: "ABC pitanja/Moreplovci.json", topic: "Moreplovci" },
    { key: "sport", url: "ABC pitanja/Sport.json", topic: "Sport" },
    { key: "brendovi", url: "ABC pitanja/Brendovi.json", topic: "Brendovi" },
    { key: "showbiz", url: "ABC pitanja/Showbiz.json", topic: "Showbiz" }
  ];
  
  let ALL_QUESTIONS = [];
  let ALL_ABC_QUESTIONS = [];
  // Each public document selects its own mode before any game or tracking code runs.
  const currentMode = document.body.dataset.quizMode || "menu";
  const currentThemeTopic = currentMode === "themed" ? document.body.dataset.quizTopic : null;
  const currentAbcTopic = currentMode === "abc_themed" ? document.body.dataset.quizTopic : null;
  let gameReady = false;
  let currentQuestion = null;

  function isAbcMode(mode = currentMode) {
    return mode === "abc_blitz" || mode === "abc_relax" || mode === "abc_themed";
  }

  const ATOMIC_JOKER_COOLDOWN_MS = 15 * 60 * 1000;
  const ATOMIC_JOKER_STORAGE_BASE_KEY = "kviztogo_atomic_jokers_v1";
  let atomicJokerStorageKey = ATOMIC_JOKER_STORAGE_BASE_KEY;
  let activeAtomicJokerType = null;
  let activeAtomicQuestionKey = null;
  let atomicJokerRefreshIntervalId = null;

  // zadržavamo postojeći set (nije nužno za queue, ali ostaje kompatibilno)
  let usedQuestionIds = new Set();

  // za miksanje težina (ostaje kao prije)
  let lastDifficulty = null;
  let sameDifficultyStreak = 0;

  // ✅ Topic cooldown za normalne modove (u tematskom se ne koristi)
  const TOPIC_COOLDOWN = 5;
  let recentTopics = [];

  // ✅ PERSISTENT (pamti između ulazaka u stranicu)
  const QUIZ_STATE_KEY = "bpqm_seen_v1";
  const COOLDOWN_MS = 3 * 60 * 60 * 1000; // 3 sata
  const RECENT_BLOCK = 12; // ne vraćaj zadnjih 12 odmah

  function loadState() {
  try {
    const raw = localStorage.getItem(QUIZ_STATE_KEY);
    if (!raw) return { playedAt: {}, recent: [] };
    const s = JSON.parse(raw);
    return {
      playedAt: (s.playedAt && typeof s.playedAt === "object") ? s.playedAt : {},
      recent: Array.isArray(s.recent) ? s.recent : []
    };
  } catch {
    return { playedAt: {}, recent: [] };
  }
  }

  function saveState(state) {
  if (state.recent.length > 200) state.recent = state.recent.slice(-200);
  localStorage.setItem(QUIZ_STATE_KEY, JSON.stringify(state));
  }

  function markPlayed(id) {
  const state = loadState();
  const key = String(id);
  const now = Date.now();
  state.playedAt[key] = now;
  state.recent.push(key);
  saveState(state);
  }

  // ✅ "špil" pitanja po modu
  let questionQueue = [];
  let queueMode = null;
  let queueTheme = null;

  let timerDurationMs = 60000;
  let remainingMs = 60000;
  let timerIntervalId = null;
  let timerRunning = false;
  let timerPausedForTyping = false;
  let typingPauseUntil = 0;
  let typingPauseUsedForCurrentQuestion = false;

  let scoreCorrect = 0;
  let scoreWrong = 0;
  let scoreTotal = 0;


  let quizFinished = false;

  /* ------------------ LOKALNI PROFIL, STATISTIKA I DIJELJENJE ------------------ */

  const LOCAL_STATS_BASE_KEY = "kviztogo_player_stats_v1";
  const PLAYER_FAB_POSITION_KEY = "kviztogo_player_fab_position_v1";
  const GUEST_IDENTITY_KEY = "kviztogo_guest_identity_v1";
  let localStatsKey = LOCAL_STATS_BASE_KEY + ":guest";
  let localStats = createEmptyLocalStats();
  let multiplayerProfileStats = { gamesPlayed: 0, wins: 0, draws: 0, losses: 0, totalCorrect: 0, totalWrong: 0, longestStreak: 0, discoveredQuestionIds: [] };
  let currentGameHistory = [];
  let currentGameStreak = 0;
  let currentGameLongestStreak = 0;
  let currentGameContinuousSeconds = 0;
  let localPlayClockIntervalId = null;
  let lastContinuousSecondSaved = 0;
  let localGameActive = false;
  let currentLocalGameMode = "blitz60";
  let currentLocalGameTheme = null;
  let currentDaily30CountsForProfile = true;
  let playerIdentity = { isGuest: true, userId: null, name: "Gost" };
  let guestIdentity = null;
  let toastTimerId = null;

  function padGuestIdPart(value, length = 2) {
    return String(value).padStart(length, "0");
  }

  function makeGuestTimestamp(date) {
    return [
      padGuestIdPart(date.getDate()),
      padGuestIdPart(date.getMonth() + 1),
      date.getFullYear(),
      padGuestIdPart(date.getHours()),
      padGuestIdPart(date.getMinutes()),
      padGuestIdPart(date.getSeconds()),
      padGuestIdPart(date.getMilliseconds(), 3)
    ].join("");
  }

  function makeStrongGuestUuid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }

    const randomBytes = new Uint8Array(16);
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      window.crypto.getRandomValues(randomBytes);
      return Array.from(randomBytes, byte => byte.toString(16).padStart(2, "0")).join("");
    }

    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  }

  function createGuestIdentity() {
    const created = new Date();
    const uuid = makeStrongGuestUuid();
    const compactUuid = uuid.replace(/[^a-z0-9]/gi, "").toUpperCase();

    return {
      version: 1,
      id: uuid,
      createdAt: created.toISOString(),
      timestamp: makeGuestTimestamp(created),
      suffix: compactUuid.slice(-8).padStart(8, "0"),
      displayName: ""
    };
  }

  function getOrCreateGuestIdentity() {
    if (guestIdentity?.id && guestIdentity?.timestamp && guestIdentity?.suffix) {
      return guestIdentity;
    }

    try {
      const saved = JSON.parse(localStorage.getItem(GUEST_IDENTITY_KEY) || "null");
      if (saved && typeof saved === "object" && saved.id && saved.timestamp) {
        const compactId = String(saved.id).replace(/[^a-z0-9]/gi, "").toUpperCase();
        guestIdentity = {
          version: 1,
          id: String(saved.id),
          createdAt: saved.createdAt || null,
          timestamp: String(saved.timestamp),
          suffix: String(saved.suffix || compactId.slice(-8) || "00000000").toUpperCase(),
          displayName: String(saved.displayName || "").trim().slice(0, 20)
        };
        localStorage.setItem(GUEST_IDENTITY_KEY, JSON.stringify(guestIdentity));
        return guestIdentity;
      }
    } catch (error) {
      console.warn("Gostujući ID nije učitan:", error);
    }

    guestIdentity = createGuestIdentity();
    try {
      localStorage.setItem(GUEST_IDENTITY_KEY, JSON.stringify(guestIdentity));
    } catch (error) {
      console.warn("Gostujući ID nije spremljen:", error);
    }
    return guestIdentity;
  }

  function getGuestDisplayName() {
    const identity = getOrCreateGuestIdentity();
    if (identity.displayName) return identity.displayName;
    return `${playerText("guest")}${identity.timestamp}${identity.suffix}`;
  }

  function saveGuestLeaderboardName(value) {
    if (!playerIdentity.isGuest) return false;
    const name = String(value || "").trim().slice(0, 20);
    const valid = /^[\p{L}\p{N}]{3,20}$/u.test(name);
    if (!valid) {
      showKvizToast(currentLang === "en"
        ? "Use 3–20 characters, letters and numbers only."
        : "Ime mora imati 3–20 znakova i smije sadržavati samo slova i brojeve.");
      return false;
    }

    const identity = getOrCreateGuestIdentity();
    identity.displayName = name;
    guestIdentity = identity;
    try {
      localStorage.setItem(GUEST_IDENTITY_KEY, JSON.stringify(identity));
    } catch (error) {
      console.warn("Ime gosta nije spremljeno:", error);
      return false;
    }
    playerIdentity.name = name;
    refreshPlayerExperienceLanguage();
    window.KvizDaily30?.setPlayerContext?.(playerIdentity);
    window.KvizLeaderboards?.refreshAll?.();
    showKvizToast(currentLang === "en" ? "Leaderboard name saved." : "Ime za ljestvicu je spremljeno.");
    return true;
  }

  function migrateLegacyGuestStats() {
    const legacyKey = LOCAL_STATS_BASE_KEY + ":guest";
    if (localStatsKey === legacyKey) return;

    try {
      if (!localStorage.getItem(localStatsKey)) {
        const legacyStats = localStorage.getItem(legacyKey);
        if (legacyStats) localStorage.setItem(localStatsKey, legacyStats);
      }
    } catch (error) {
      console.warn("Stara statistika gosta nije prenesena:", error);
    }
  }

  function playerText(key) {
    const copy = {
      hr: {
        guest: "Gost",
        deviceSaved: "Tvoj profil znanja na ovom uređaju",
        guestHeading: "Igraš kao gost",
        signInNote: "Rezultati se pamte na ovom uređaju. Napravi pravi profil kako bi kasnije sačuvao napredak i koristio ga na drugim uređajima.",
        signIn: "Sačuvaj moj napredak",
        profileNote: "Prijavljen si. Ovaj pregled trenutačno prikazuje lokalnu statistiku s ovog uređaja.",
        profileLink: "Otvori pravi profil",
        overview: "Pregled znanja",
        overviewCopy: "Svi tvoji odgovori i otkrivena pitanja na jednom mjestu.",
        total: "Ukupno",
        result: "Rezultat",
        totalResult: "Ukupni rezultat",
        bestGame: "Najbolja partija",
        overallGames: "Odigrano kvizova",
        games: "Odigrano partija",
        longestCorrectStreak: "Najduži niz točnih",
        playedGamesOverview: "Pregled odigranih kvizova",
        hidePlayedGamesOverview: "Sakrij pregled odigranih kvizova",
        successLine: "{percent}% uspješnosti",
        rareAnswers: "Rijetki odgovori",
        rareCopy: "Rijetki minerali u zemlji. Rijetki odgovori u glavi.",
        raritySilver: "Silver",
        rarityGolden: "Golden",
        rarityPlatinum: "Platinum",
        rarityLegendary: "Legendary",
        rareQuestion: "{rarity} pitanje",
        rareCollectedToast: "{rarity} odgovor prikupljen!",
        answered: "Odgovorena pitanja",
        correct: "Ukupno točnih",
        average: "Ukupna uspješnost",
        discovered: "Otkrivena pitanja",
        knowledgeProgress: "Otkriveno različitih pitanja",
        streak: "Najduži niz",
        accuracy: "Uspješnost",
        blitzTitle: "Blitz 60s",
        blitzCopy: "Poštena usporedba jer svi imaju isto vrijeme.",
        blitzRecord: "Blitz rekord",
        relaxTitle: "Bez vremena",
        relaxCopy: "Tvoja privatna statistika igre bez vremenskog ograničenja.",
        themedTitle: "Tematski kvizovi",
        themedCopy: "Tvoja privatna statistika kvizova po odabranim temama.",
        themesPlayed: "Odigrane teme",
        themesCount: "{count} tema",
        collectionTitle: "Kviz kolekcije",
        collectionCopy: "Posebni kvizovi od 20 pitanja o jednoj konkretnoj temi.",
        collectionProgress: "Prikupljeno kvizova",
        collectionView: "Pogledaj kolekciju",
        collectionModalTitle: "Kviz kolekcije",
        collectionModalCopy: "Svaki kviz ima 20 unaprijed odabranih pitanja. Svi igrači dobivaju ista pitanja istim redoslijedom.",
        collectionSummary: "Tvoja kolekcija",
        collectionAll: "Sve",
        collectionCompleted: "Odigrano",
        collectionNotPlayed: "Neodigrano",
        collectionQuestions: "20 pitanja",
        collectionBest: "Najbolji rezultat: {score}/20",
        collectionAttempts: "Pokušaji: {count}",
        collectionStatusCompleted: "✓ Prikupljeno",
        collectionStatusNotPlayed: "Nije odigrano",
        collectionStatusUpcoming: "Uskoro",
        collectionJapaneseArt: "Japanska umjetnost",
        collectionItalianFashion: "Talijanska moda",
        collectionDinamo: "GNK Dinamo Zagreb",
        multiplayerTitle: "Multiplayer",
        multiplayerCopy: "Igraj 1 na 1 protiv prijatelja ili drugih kvizaša.",
        play: "Igraj",
        comingSoon: "Uskoro",

        sharePrompt: "Sjetili ste se nekoga na ovom pitanju? Pošaljite mu i provjerite zna li odgovor.",
        shareButton: "📤 Pošalji pitanje",
        shareTitle: "KvizToGo pitanje",
        shareMessage: "Možeš li odgovoriti na ovo pitanje?\n\nSjetio/la sam te se baš na ovom pitanju 😄\nOdigraj i ti na KvizToGo i provjeri svoje znanje:\nhttps://kviztogo.com/online-kviz",
        shareResultButton: "📤 Podijeli rezultat",
        shareResultTitle: "Moj KvizToGo rezultat",
        shareResultHeading: "MOJ REZULTAT",
        shareResultCorrect: "Točno",
        shareResultWrong: "Netočno",
        shareResultCta: "Misliš da možeš bolje? Odigraj i ti.",
        shareResultMessage: "Upravo sam ostvario rezultat {score} ({percent}%) na KvizToGo! 🎯\n\nMisliš da možeš bolje? Odigraj i ti:\nhttps://kviztogo.com/online-kviz",
        shareResultSuccess: "Rezultat je spreman za dijeljenje.",
        shareResultFallback: "Slika rezultata je preuzeta, a poveznica za kviz kopirana je kada je to preglednik dopustio.",
        shareFallback: "Dijeljenje slike nije podržano u ovom pregledniku pa je slika preuzeta na uređaj.",
        shareSuccess: "Pitanje je spremno za slanje.",
        downloadHistory: "📥 Preuzmi cijelu odigranu povijest",
        downloadHistoryNote: "Sva pitanja i odgovori iz trenutačne partije spremit će se u jednu dugu PNG sliku.",
        nothingToDownload: "Još nema odgovorenih pitanja za preuzimanje.",
        historyReady: "Cijela odigrana povijest spremljena je kao PNG slika.",
        questionCardFooter: "Pošalji prijatelju i provjeri zna li odgovor.",
        challenge: "MOŽEŠ LI ODGOVORITI?",
        noAnswer: "Nema odgovora",
        skipped: "Preskočeno",
        yourAnswer: "Tvoj odgovor",
        correctAnswer: "Točan odgovor",
        score: "Rezultat",
        success: "uspješnosti",
        historyTitle: "Odigrana povijest",
        openStats: "Otvori profil znanja",
        close: "Zatvori"
      },
      en: {
        guest: "Guest",
        deviceSaved: "Your knowledge profile on this device",
        guestHeading: "You are playing as a guest",
        signInNote: "Results are saved on this device. Create a real profile so you can later keep your progress and use it on other devices.",
        signIn: "Save my progress",
        profileNote: "You are signed in. This overview currently shows local statistics from this device.",
        profileLink: "Open full profile",
        overview: "Knowledge overview",
        overviewCopy: "All your answers and discovered questions in one place.",
        total: "Overall",
        result: "Result",
        totalResult: "Overall result",
        bestGame: "Best game",
        overallGames: "Quizzes played",
        games: "Games played",
        longestCorrectStreak: "Longest correct streak",
        playedGamesOverview: "Played quiz overview",
        hidePlayedGamesOverview: "Hide played quiz overview",
        successLine: "{percent}% accuracy",
        rareAnswers: "Rare answers",
        rareCopy: "Rare minerals in the ground. Rare answers in your mind.",
        raritySilver: "Silver",
        rarityGolden: "Golden",
        rarityPlatinum: "Platinum",
        rarityLegendary: "Legendary",
        rareQuestion: "{rarity} question",
        rareCollectedToast: "{rarity} answer collected!",
        answered: "Questions answered",
        correct: "Total correct",
        average: "Overall accuracy",
        discovered: "Questions discovered",
        knowledgeProgress: "Unique questions discovered",
        streak: "Longest streak",
        accuracy: "Accuracy",
        blitzTitle: "Blitz 60s",
        blitzCopy: "A fair comparison because everyone has the same time.",
        blitzRecord: "Blitz record",
        relaxTitle: "No timer",
        relaxCopy: "Your private statistics for untimed play.",
        themedTitle: "Themed quizzes",
        themedCopy: "Your private statistics for quizzes in selected themes.",
        themesPlayed: "Themes played",
        themesCount: "{count} themes",
        collectionTitle: "Quiz Collections",
        collectionCopy: "Special 20-question quizzes about one specific subject.",
        collectionProgress: "Quizzes collected",
        collectionView: "View collection",
        collectionModalTitle: "Quiz Collections",
        collectionModalCopy: "Each quiz has 20 preselected questions. Every player gets the same questions in the same order.",
        collectionSummary: "Your collection",
        collectionAll: "All",
        collectionCompleted: "Played",
        collectionNotPlayed: "Not played",
        collectionQuestions: "20 questions",
        collectionBest: "Best score: {score}/20",
        collectionAttempts: "Attempts: {count}",
        collectionStatusCompleted: "✓ Collected",
        collectionStatusNotPlayed: "Not played yet",
        collectionStatusUpcoming: "Coming soon",
        collectionJapaneseArt: "Japanese Art",
        collectionItalianFashion: "Italian Fashion",
        collectionDinamo: "GNK Dinamo Zagreb",
        multiplayerTitle: "Multiplayer",
        multiplayerCopy: "Play 1v1 against friends or other quiz players.",
        play: "Play",
        comingSoon: "Coming soon",

        sharePrompt: "Did this question remind you of someone? Send it and see if they know the answer.",
        shareButton: "📤 Send question",
        shareTitle: "KvizToGo question",
        shareMessage: "Can you answer this question?\n\nThis question made me think of you 😄\nPlay KvizToGo too and put your knowledge to the test:\nhttps://kviztogo.com/online-kviz",
        shareResultButton: "📤 Share result",
        shareResultTitle: "My KvizToGo result",
        shareResultHeading: "MY RESULT",
        shareResultCorrect: "Correct",
        shareResultWrong: "Incorrect",
        shareResultCta: "Think you can do better? Give it a try.",
        shareResultMessage: "I just scored {score} ({percent}%) on KvizToGo! 🎯\n\nThink you can do better? Play now:\nhttps://kviztogo.com/online-kviz",
        shareResultSuccess: "Your result is ready to share.",
        shareResultFallback: "The result image was downloaded, and the quiz link was copied when the browser allowed it.",
        shareFallback: "Image sharing is not supported in this browser, so the image was downloaded to your device.",
        shareSuccess: "The question is ready to send.",
        downloadHistory: "📥 Download full played history",
        downloadHistoryNote: "All questions and answers from the current game will be saved as one long PNG image.",
        nothingToDownload: "There are no answered questions to download yet.",
        historyReady: "The full played history was saved as a PNG image.",
        questionCardFooter: "Send it to a friend and see if they know the answer.",
        challenge: "CAN YOU ANSWER?",
        noAnswer: "No answer",
        skipped: "Skipped",
        yourAnswer: "Your answer",
        correctAnswer: "Correct answer",
        score: "Score",
        success: "accuracy",
        historyTitle: "Played history",
        openStats: "Open knowledge profile",
        close: "Close"
      }
    };
    return copy[currentLang]?.[key] || copy.hr[key] || key;
  }

  function formatPlayerText(key, values = {}) {
    let value = playerText(key);
    Object.entries(values).forEach(([name, replacement]) => {
      value = value.replaceAll(`{${name}}`, String(replacement));
    });
    return value;
  }

  function createEmptyModeStats() {
    return {
      gamesPlayed: 0,
      totalCorrect: 0,
      totalWrong: 0,
      bestScore: 0,
      bestTotal: 0,
      bestPercent: 0,
      longestStreak: 0,
      themesPlayed: [],
      topicStats: {}
    };
  }

  function createEmptyLocalStats() {
    return {
      gamesPlayed: 0,
      totalCorrect: 0,
      totalWrong: 0,
      bestScore: 0,
      bestPercent: 0,
      longestStreak: 0,
      discoveredQuestionIds: [],
      modeStats: {
        blitz60: createEmptyModeStats(),
        relax: createEmptyModeStats(),
        themed: createEmptyModeStats(),
        abc: createEmptyModeStats(),
        scroll: createEmptyModeStats()
      },
      collectionStats: {
        completedIds: [],
        bestScores: {},
        attempts: {}
      },
      rareAnswers: {
        silver: [],
        golden: [],
        platinum: [],
        legendary: []
      },
      rareSeenQuestionIds: [],
      shareCount: 0,
      maxContinuousPlaySeconds: 0,
      updatedAt: null
    };
  }

  function normalizeModeStats(value) {
    const s = value && typeof value === "object" ? value : {};
    const topicStats = {};
    if (s.topicStats && typeof s.topicStats === "object") {
      Object.entries(s.topicStats).forEach(([topic, stats]) => {
        const item = stats && typeof stats === "object" ? stats : {};
        topicStats[String(topic)] = {
          gamesPlayed: Math.max(0, Number(item.gamesPlayed) || 0),
          totalCorrect: Math.max(0, Number(item.totalCorrect) || 0),
          totalWrong: Math.max(0, Number(item.totalWrong) || 0),
          bestScore: Math.max(0, Number(item.bestScore) || 0),
          bestPercent: Math.max(0, Number(item.bestPercent) || 0)
        };
      });
    }
    return {
      gamesPlayed: Math.max(0, Number(s.gamesPlayed) || 0),
      totalCorrect: Math.max(0, Number(s.totalCorrect) || 0),
      totalWrong: Math.max(0, Number(s.totalWrong) || 0),
      bestScore: Math.max(0, Number(s.bestScore) || 0),
      bestTotal: Math.max(0, Number(s.bestTotal) || (
        Number(s.bestScore) > 0 && Number(s.bestPercent) > 0
          ? Math.max(Number(s.bestScore), Math.round(Number(s.bestScore) / (Number(s.bestPercent) / 100)))
          : 0
      )),
      bestPercent: Math.max(0, Number(s.bestPercent) || 0),
      longestStreak: Math.max(0, Number(s.longestStreak) || 0),
      themesPlayed: Array.isArray(s.themesPlayed) ? [...new Set(s.themesPlayed.map(String))].slice(-500) : [],
      topicStats
    };
  }

  function normalizeLocalStats(value) {
    const empty = createEmptyLocalStats();
    const s = value && typeof value === "object" ? value : {};
    const collectionStats = s.collectionStats && typeof s.collectionStats === "object" ? s.collectionStats : {};
    const rareAnswers = s.rareAnswers && typeof s.rareAnswers === "object" ? s.rareAnswers : {};
    const normalizeRareIds = value => Array.isArray(value)
      ? [...new Set(value.map(String))].slice(-1000)
      : [];
    return {
      gamesPlayed: Math.max(0, Number(s.gamesPlayed) || 0),
      totalCorrect: Math.max(0, Number(s.totalCorrect) || 0),
      totalWrong: Math.max(0, Number(s.totalWrong) || 0),
      bestScore: Math.max(0, Number(s.bestScore) || 0),
      bestPercent: Math.max(0, Number(s.bestPercent) || 0),
      longestStreak: Math.max(0, Number(s.longestStreak) || 0),
      discoveredQuestionIds: Array.isArray(s.discoveredQuestionIds)
        ? [...new Set(s.discoveredQuestionIds.map(String))].slice(-10000)
        : empty.discoveredQuestionIds,
      modeStats: {
        blitz60: normalizeModeStats(s.modeStats?.blitz60),
        relax: normalizeModeStats(s.modeStats?.relax),
        themed: normalizeModeStats(s.modeStats?.themed),
        abc: normalizeModeStats(s.modeStats?.abc),
        scroll: normalizeModeStats(s.modeStats?.scroll)
      },
      collectionStats: {
        completedIds: Array.isArray(collectionStats.completedIds) ? [...new Set(collectionStats.completedIds.map(String))].slice(-1000) : [],
        bestScores: collectionStats.bestScores && typeof collectionStats.bestScores === "object" ? collectionStats.bestScores : {},
        attempts: collectionStats.attempts && typeof collectionStats.attempts === "object" ? collectionStats.attempts : {}
      },
      rareAnswers: {
        silver: normalizeRareIds(rareAnswers.silver),
        golden: normalizeRareIds(rareAnswers.golden || rareAnswers.gold),
        platinum: normalizeRareIds(rareAnswers.platinum),
        legendary: normalizeRareIds(rareAnswers.legendary)
      },
      rareSeenQuestionIds: Array.isArray(s.rareSeenQuestionIds)
        ? [...new Set(s.rareSeenQuestionIds.map(String))].slice(-2000)
        : [],
      shareCount: Math.max(0, Number(s.shareCount) || 0),
      maxContinuousPlaySeconds: Math.max(0, Number(s.maxContinuousPlaySeconds) || 0),
      updatedAt: s.updatedAt || null
    };
  }


  const MULTIPLAYER_STATS_BASE_KEY = "kviztogo_multiplayer_stats_v1";

  function normalizeMultiplayerProfileStats(value) {
    const s = value && typeof value === "object" ? value : {};
    return {
      gamesPlayed: Math.max(0, Number(s.gamesPlayed ?? s.games_played) || 0),
      wins: Math.max(0, Number(s.wins) || 0),
      draws: Math.max(0, Number(s.draws) || 0),
      losses: Math.max(0, Number(s.losses) || 0),
      totalCorrect: Math.max(0, Number(s.totalCorrect ?? s.total_correct) || 0),
      totalWrong: Math.max(0, Number(s.totalWrong ?? s.total_wrong) || 0),
      longestStreak: Math.max(0, Number(s.longestStreak ?? s.longest_streak) || 0),
      discoveredQuestionIds: Array.isArray(s.discoveredQuestionIds)
        ? [...new Set(s.discoveredQuestionIds.map(String))].slice(-10000)
        : Array.isArray(s.discovered_question_ids)
          ? [...new Set(s.discovered_question_ids.map(String))].slice(-10000)
          : []
    };
  }

  function getLocalMultiplayerProfileStats() {
    const identity = playerIdentity.isGuest
      ? "guest:" + getOrCreateGuestIdentity().id
      : "user:" + playerIdentity.userId;
    try {
      return normalizeMultiplayerProfileStats(
        JSON.parse(localStorage.getItem(MULTIPLAYER_STATS_BASE_KEY + ":" + identity) || "null")
      );
    } catch (_) {
      return normalizeMultiplayerProfileStats(null);
    }
  }

  async function loadMultiplayerProfileStats() {
    const local = getLocalMultiplayerProfileStats();
    multiplayerProfileStats = local;
    if (playerIdentity.isGuest || !playerIdentity.userId || !supabaseClient) return;

    try {
      const { data, error } = await supabaseClient
        .from("multiplayer_profile_summary")
        .select("games_played,wins,draws,losses,total_correct,total_wrong,longest_streak,discovered_question_ids")
        .eq("user_id", playerIdentity.userId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return;
      const remote = normalizeMultiplayerProfileStats(data);
      if (remote.gamesPlayed > local.gamesPlayed) {
        multiplayerProfileStats = remote;
      } else if (local.gamesPlayed > remote.gamesPlayed) {
        multiplayerProfileStats = local;
      } else {
        multiplayerProfileStats = {
          gamesPlayed: remote.gamesPlayed,
          wins: Math.max(remote.wins, local.wins),
          draws: Math.max(remote.draws, local.draws),
          losses: Math.max(remote.losses, local.losses),
          totalCorrect: Math.max(remote.totalCorrect, local.totalCorrect),
          totalWrong: Math.max(remote.totalWrong, local.totalWrong),
          longestStreak: Math.max(remote.longestStreak, local.longestStreak),
          discoveredQuestionIds: [...new Set([
            ...remote.discoveredQuestionIds,
            ...local.discoveredQuestionIds
          ])].slice(-10000)
        };
      }
    } catch (error) {
      console.warn("Multiplayer statistika nije učitana:", error);
    }
  }

  let specialPanel = {owner:undefined, stats:null, status:"loading", rooms:[], historyStatus:"idle"};
  let specialAssets;
  const specialPanelOwner = () => playerIdentity.isGuest ? "guest" : playerIdentity.userId;
  function currentSpecialPanel() {
    const owner = specialPanelOwner();
    if (specialPanel.owner !== owner) specialPanel = {owner, stats:null, status:"loading", rooms:[], historyStatus:"idle"};
    return specialPanel;
  }
  function loadPanelScript(path) {
    return new Promise((resolve,reject) => {
      const script = document.createElement("script");
      script.src = new URL(path, KTG_GAME_SCRIPT).href;
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error("Profile asset is unavailable")); };
      document.head.append(script);
    });
  }
  function ensureSpecialPanelAssets() {
    if (!specialAssets) specialAssets = Promise.all([
      window.KvizSpecialTracking || loadPanelScript("posebni-tracking.js?v=d3a3fe1b97"),
      window.KTGProfileSpecial || loadPanelScript("profil-special.js?v=47892fcedc"),
      window.KTGGroupHistory || loadPanelScript("../kompletni-kvizovi/moji-grupni-kvizovi.js?v=2")
    ]).catch(error => { specialAssets = null; throw error; });
    return specialAssets;
  }
  async function loadSpecialPanelStats() {
    const panel = currentSpecialPanel();
    if (panel.busy) return;
    panel.busy = true;
    try {
      await ensureSpecialPanelAssets();
      let values;
      if (panel.owner === "guest") {
        const runs = window.KvizSpecialTracking.read();
        values = {stats:window.KTGProfileSpecial.combine([],[],runs),status:runs.length?"local":"ready"};
      } else {
        const {data,error} = await supabaseClient.auth.getSession();
        if (error || data?.session?.user?.id !== panel.owner) return;
        values = await window.KTGProfileSpecial.read(supabaseClient,panel.owner);
        const current = await supabaseClient.auth.getSession();
        if (current.data?.session?.user?.id !== panel.owner) return;
      }
      if (currentSpecialPanel() !== panel) return;
      panel.stats = values.stats;
      panel.status = values.status;
    } catch (_) {
      if (currentSpecialPanel() !== panel) return;
      panel.status = "error";
    } finally {
      panel.busy = false;
      if (currentSpecialPanel() === panel) {
        updatePlayerStatsUI();
        if (!document.getElementById("player-achievements-details")?.classList.contains("open")) renderCrownAchievements();
      }
    }
  }
  function renderSpecialPanelHistory() {
    const panel = currentSpecialPanel();
    const root = document.getElementById("floating-group-history");
    if (!root) return;
    const summary = document.getElementById("floating-group-history-title");
    const status = document.getElementById("floating-group-history-status");
    const list = document.getElementById("floating-group-history-list");
    root.hidden = panel.owner === "guest";
    if (root.hidden) { root.open = false; list.replaceChildren(); return; }
    summary.textContent = achievementLanguage("Povijest grupnih kvizova","Group quiz history");
    status.textContent = panel.historyStatus === "loading" ? achievementLanguage("Učitavam povijest…","Loading history…") :
      panel.historyStatus === "error" ? achievementLanguage("Povijest trenutačno nije dostupna.","History is currently unavailable.") :
      panel.historyStatus === "ready" && !panel.rooms.length ? achievementLanguage("Još nemaš završenih grupnih kvizova.","You don't have any finished group quizzes yet.") : "";
    root.setAttribute("aria-busy",String(panel.historyStatus === "loading"));
    list.replaceChildren();
    for (const room of panel.rooms) {
      if (!/^[A-HJ-NP-Z2-9]{12}$/.test(room.code) || ![1,2].includes(room.volume) || !Number.isFinite(room.start)) continue;
      const item = document.createElement("li"), link = document.createElement("a");
      const url = new URL("../kompletni-kvizovi/grupni-kviz.html",KTG_GAME_SCRIPT);
      url.searchParams.set("code",room.code);
      link.href = url.href;
      const date = new Date(room.start).toLocaleString(currentLang === "en" ? "en-GB" : "hr-HR",{dateStyle:"medium",timeStyle:"short"});
      link.textContent = achievementLanguage("Kviz općeg znanja","General Knowledge Quiz") + " Vol. " + room.volume + " · " + date;
      item.append(link);
      list.append(item);
    }
  }
  async function loadSpecialPanelHistory() {
    const panel = currentSpecialPanel();
    if (panel.owner === "guest" || panel.historyStatus === "loading" || !supabaseClient) return;
    panel.historyStatus = "loading";
    panel.rooms = [];
    renderSpecialPanelHistory();
    try {
      await ensureSpecialPanelAssets();
      const {data,error} = await supabaseClient.auth.getSession();
      if (error || data?.session?.user?.id !== panel.owner || !data.session.access_token) throw new Error("History unavailable");
      const rooms = await window.KTGGroupHistory.listFinished(data.session.access_token);
      const current = await supabaseClient.auth.getSession();
      if (currentSpecialPanel() !== panel || current.data?.session?.user?.id !== panel.owner) return;
      panel.rooms = rooms;
      panel.historyStatus = "ready";
    } catch (_) {
      if (currentSpecialPanel() !== panel) return;
      panel.historyStatus = "error";
    }
    if (currentSpecialPanel() === panel) renderSpecialPanelHistory();
  }
  function renderSpecialPanel() {
    const panel = currentSpecialPanel();
    const mount = document.getElementById("floating-special-stats");
    if (mount && window.KTGProfileSpecial) window.KTGProfileSpecial.renderStats(mount,panel.stats,panel.status,achievementLanguage);
    else if (mount) mount.textContent = panel.status === "error" ? achievementLanguage("Statistika trenutačno nije dostupna.","Statistics are currently unavailable.") : "";
    renderSpecialPanelHistory();
  }
  function getCombinedKnowledgeStats() {
    const sources = [localStats,multiplayerProfileStats,...Object.values(currentSpecialPanel().stats || {})];
    const amount = (stat, field) => Math.max(0,Number(stat[field]) || 0);
    const sum = field => sources.reduce((total,stat) => total+amount(stat,field),0);
    return {
      totalCorrect:sum("totalCorrect"), totalWrong:sum("totalWrong"), gamesPlayed:sum("gamesPlayed"),
      longestStreak:Math.max(...sources.map(stat=>amount(stat,"longestStreak"))),
      discoveredQuestionIds:[...new Set(sources.flatMap(stat=>Array.isArray(stat.discoveredQuestionIds)?stat.discoveredQuestionIds:[]).map(String))]
    };
  }

  /* ------------------ TRAJNI PROFIL U SUPABASEU ------------------ */
  const ACCOUNT_PROGRESS_TABLE = "player_progress";
  const ACCOUNT_PROGRESS_VERSION = 1;
  const ACCOUNT_MIGRATION_MARKER_BASE = "kviztogo_progress_migrated_v1";
  const ACCOUNT_DIRTY_MARKER_BASE = "kviztogo_progress_dirty_v1";
  let accountProgressSyncReady = false;
  let accountProgressSyncUnavailable = false;
  let accountProgressSyncTimerId = null;
  let accountProgressSyncChain = Promise.resolve();

  function normalizeAtomicJokerState(value) {
    const empty = createEmptyAtomicJokerState();
    const state = value && typeof value === "object" ? value : {};
    return {
      cooldownUntil: {
        letter: Math.max(0, Number(state.cooldownUntil?.letter) || 0),
        anagram: Math.max(0, Number(state.cooldownUntil?.anagram) || 0),
        reveal: Math.max(0, Number(state.cooldownUntil?.reveal) || 0)
      },
      uses: {
        letter: Math.max(0, Number(state.uses?.letter) || 0),
        anagram: Math.max(0, Number(state.uses?.anagram) || 0),
        reveal: Math.max(0, Number(state.uses?.reveal) || 0)
      }
    };
  }

  function normalizeProgressPackage(value) {
    const source = value && typeof value === "object" ? value : {};
    return {
      version: ACCOUNT_PROGRESS_VERSION,
      stats: normalizeLocalStats(source.stats || source),
      atomicJokers: normalizeAtomicJokerState(source.atomicJokers),
      questionTotal: Math.max(0, Number(source.questionTotal) || 0),
      syncedAt: source.syncedAt || null
    };
  }

  function chooseBetterModeGame(a, b) {
    const aa = normalizeModeStats(a);
    const bb = normalizeModeStats(b);
    const aTuple = [aa.bestScore, aa.bestPercent, aa.bestTotal];
    const bTuple = [bb.bestScore, bb.bestPercent, bb.bestTotal];
    for (let i = 0; i < aTuple.length; i += 1) {
      if (bTuple[i] > aTuple[i]) return bb;
      if (bTuple[i] < aTuple[i]) return aa;
    }
    return aa;
  }

  function mergeModeStatsAdditive(left, right) {
    const a = normalizeModeStats(left);
    const b = normalizeModeStats(right);
    const better = chooseBetterModeGame(a, b);
    const topicStats = {};
    const topics = new Set([...Object.keys(a.topicStats || {}), ...Object.keys(b.topicStats || {})]);
    topics.forEach(topic => {
      const x = a.topicStats?.[topic] || {};
      const y = b.topicStats?.[topic] || {};
      topicStats[topic] = {
        gamesPlayed: Math.max(0, Number(x.gamesPlayed) || 0) + Math.max(0, Number(y.gamesPlayed) || 0),
        totalCorrect: Math.max(0, Number(x.totalCorrect) || 0) + Math.max(0, Number(y.totalCorrect) || 0),
        totalWrong: Math.max(0, Number(x.totalWrong) || 0) + Math.max(0, Number(y.totalWrong) || 0),
        bestScore: Math.max(0, Number(x.bestScore) || 0, Number(y.bestScore) || 0),
        bestPercent: Math.max(0, Number(x.bestPercent) || 0, Number(y.bestPercent) || 0)
      };
    });
    return {
      gamesPlayed: a.gamesPlayed + b.gamesPlayed,
      totalCorrect: a.totalCorrect + b.totalCorrect,
      totalWrong: a.totalWrong + b.totalWrong,
      bestScore: better.bestScore,
      bestTotal: better.bestTotal,
      bestPercent: better.bestPercent,
      longestStreak: Math.max(a.longestStreak, b.longestStreak),
      themesPlayed: [...new Set([...(a.themesPlayed || []), ...(b.themesPlayed || [])])].slice(-500),
      topicStats
    };
  }

  function mergeLocalStatsAdditive(left, right) {
    const a = normalizeLocalStats(left);
    const b = normalizeLocalStats(right);
    const collectionIds = [...new Set([...(a.collectionStats.completedIds || []), ...(b.collectionStats.completedIds || [])])];
    const bestScores = { ...(a.collectionStats.bestScores || {}) };
    Object.entries(b.collectionStats.bestScores || {}).forEach(([id, score]) => {
      bestScores[id] = Math.max(Number(bestScores[id]) || 0, Number(score) || 0);
    });
    const attempts = { ...(a.collectionStats.attempts || {}) };
    Object.entries(b.collectionStats.attempts || {}).forEach(([id, count]) => {
      attempts[id] = Math.max(0, Number(attempts[id]) || 0) + Math.max(0, Number(count) || 0);
    });
    const mergeIds = (x, y, limit) => [...new Set([...(x || []), ...(y || [])].map(String))].slice(-limit);
    return normalizeLocalStats({
      gamesPlayed: a.gamesPlayed + b.gamesPlayed,
      totalCorrect: a.totalCorrect + b.totalCorrect,
      totalWrong: a.totalWrong + b.totalWrong,
      bestScore: Math.max(a.bestScore, b.bestScore),
      bestPercent: Math.max(a.bestPercent, b.bestPercent),
      longestStreak: Math.max(a.longestStreak, b.longestStreak),
      discoveredQuestionIds: mergeIds(a.discoveredQuestionIds, b.discoveredQuestionIds, 10000),
      modeStats: {
        blitz60: mergeModeStatsAdditive(a.modeStats.blitz60, b.modeStats.blitz60),
        relax: mergeModeStatsAdditive(a.modeStats.relax, b.modeStats.relax),
        themed: mergeModeStatsAdditive(a.modeStats.themed, b.modeStats.themed),
        abc: mergeModeStatsAdditive(a.modeStats.abc, b.modeStats.abc),
        scroll: mergeModeStatsAdditive(a.modeStats.scroll, b.modeStats.scroll)
      },
      collectionStats: { completedIds: collectionIds, bestScores, attempts },
      rareAnswers: {
        silver: mergeIds(a.rareAnswers.silver, b.rareAnswers.silver, 1000),
        golden: mergeIds(a.rareAnswers.golden, b.rareAnswers.golden, 1000),
        platinum: mergeIds(a.rareAnswers.platinum, b.rareAnswers.platinum, 1000),
        legendary: mergeIds(a.rareAnswers.legendary, b.rareAnswers.legendary, 1000)
      },
      rareSeenQuestionIds: mergeIds(a.rareSeenQuestionIds, b.rareSeenQuestionIds, 2000),
      shareCount: a.shareCount + b.shareCount,
      maxContinuousPlaySeconds: Math.max(a.maxContinuousPlaySeconds, b.maxContinuousPlaySeconds),
      updatedAt: new Date().toISOString()
    });
  }

  function mergeAtomicJokersAdditive(left, right) {
    const a = normalizeAtomicJokerState(left);
    const b = normalizeAtomicJokerState(right);
    return {
      cooldownUntil: {
        letter: Math.max(a.cooldownUntil.letter, b.cooldownUntil.letter),
        anagram: Math.max(a.cooldownUntil.anagram, b.cooldownUntil.anagram),
        reveal: Math.max(a.cooldownUntil.reveal, b.cooldownUntil.reveal)
      },
      uses: {
        letter: a.uses.letter + b.uses.letter,
        anagram: a.uses.anagram + b.uses.anagram,
        reveal: a.uses.reveal + b.uses.reveal
      }
    };
  }

  function statsHaveProgress(stats) {
    const s = normalizeLocalStats(stats);
    return Boolean(
      s.totalCorrect || s.totalWrong || s.gamesPlayed || s.shareCount ||
      s.maxContinuousPlaySeconds || s.discoveredQuestionIds.length ||
      RARITY_ORDER.some(rarity => s.rareAnswers[rarity].length)
    );
  }

  function atomicHasProgress(state) {
    const s = normalizeAtomicJokerState(state);
    return Boolean(s.uses.letter || s.uses.anagram || s.uses.reveal ||
      s.cooldownUntil.letter || s.cooldownUntil.anagram || s.cooldownUntil.reveal);
  }

  function getAccountMarkerKey(kind) {
    return `${kind}:${playerIdentity.userId || "guest"}`;
  }

  function markAccountProgressDirty() {
    if (playerIdentity.isGuest || !playerIdentity.userId) return;
    try { localStorage.setItem(getAccountMarkerKey(ACCOUNT_DIRTY_MARKER_BASE), String(Date.now())); } catch (_) {}
  }

  function buildAccountProgressPackage() {
    let questionTotal = 0;
    try { questionTotal = typeof getTotalQuestionCount === "function" ? getTotalQuestionCount() : 0; } catch (_) {}
    return {
      version: ACCOUNT_PROGRESS_VERSION,
      stats: normalizeLocalStats(localStats),
      atomicJokers: normalizeAtomicJokerState(loadAtomicJokerState()),
      questionTotal: Math.max(0, Number(questionTotal) || 0),
      syncedAt: new Date().toISOString()
    };
  }

  function writeAccountLocalMirror(progress) {
    const normalized = normalizeProgressPackage(progress);
    localStats = normalized.stats;
    try {
      localStorage.setItem(localStatsKey, JSON.stringify(localStats));
      localStorage.setItem(atomicJokerStorageKey, JSON.stringify(normalized.atomicJokers));
    } catch (error) {
      console.warn("Lokalna kopija profila nije spremljena:", error);
    }
  }

  async function upsertAccountProgress(progress) {
    if (!supabaseClient || playerIdentity.isGuest || !playerIdentity.userId) return false;
    const payload = normalizeProgressPackage(progress);
    payload.syncedAt = new Date().toISOString();
    const { error } = await supabaseClient
      .from(ACCOUNT_PROGRESS_TABLE)
      .upsert({
        user_id: playerIdentity.userId,
        progress: payload,
        updated_at: payload.syncedAt
      }, { onConflict: "user_id" });
    if (error) throw error;
    try { localStorage.removeItem(getAccountMarkerKey(ACCOUNT_DIRTY_MARKER_BASE)); } catch (_) {}
    return true;
  }

  function scheduleAccountProgressSync(delay = 450) {
    if (!accountProgressSyncReady || accountProgressSyncUnavailable || playerIdentity.isGuest) return;
    window.clearTimeout(accountProgressSyncTimerId);
    accountProgressSyncTimerId = window.setTimeout(() => {
      accountProgressSyncChain = accountProgressSyncChain
        .catch(() => {})
        .then(async () => {
          try {
            await upsertAccountProgress(buildAccountProgressPackage());
          } catch (error) {
            console.warn("Profil napretka nije sinkroniziran:", error);
          }
        });
    }, delay);
  }

  function collectGuestStatSources() {
    const prefix = `${LOCAL_STATS_BASE_KEY}:guest`;
    const sources = [];
    const keys = [];
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith(prefix) || key === localStatsKey) continue;
        const parsed = JSON.parse(localStorage.getItem(key) || "null");
        const normalized = normalizeLocalStats(parsed);
        if (!statsHaveProgress(normalized)) continue;
        const signature = JSON.stringify(normalized);
        if (sources.some(item => item.signature === signature)) continue;
        sources.push({ key, stats: normalized, signature });
        keys.push(key);
      }
    } catch (error) {
      console.warn("Gostujući napredak nije pročitan:", error);
    }
    return { sources, keys };
  }

  async function initializeAccountProgressSync() {
    if (!supabaseClient || playerIdentity.isGuest || !playerIdentity.userId) return;
    const migrationKey = getAccountMarkerKey(ACCOUNT_MIGRATION_MARKER_BASE);
    const dirtyKey = getAccountMarkerKey(ACCOUNT_DIRTY_MARKER_BASE);
    try {
      const { data, error } = await supabaseClient
        .from(ACCOUNT_PROGRESS_TABLE)
        .select("progress, updated_at")
        .eq("user_id", playerIdentity.userId)
        .maybeSingle();
      if (error) throw error;

      const remoteExists = Boolean(data?.progress);
      const remote = normalizeProgressPackage(data?.progress || {});
      const localPackage = {
        version: ACCOUNT_PROGRESS_VERSION,
        stats: normalizeLocalStats(localStats),
        atomicJokers: normalizeAtomicJokerState(loadAtomicJokerState()),
        questionTotal: Math.max(remote.questionTotal, typeof getTotalQuestionCount === "function" ? getTotalQuestionCount() : 0),
        syncedAt: new Date().toISOString()
      };
      const isDirty = Boolean(localStorage.getItem(dirtyKey));
      const migrationDone = Boolean(localStorage.getItem(migrationKey));
      let merged = isDirty || !remoteExists ? localPackage : remote;
      let needsUpsert = isDirty || !remoteExists;
      const guest = migrationDone ? { sources: [], keys: [] } : collectGuestStatSources();

      if (!migrationDone) {
        const localStatsSignature = JSON.stringify(normalizeLocalStats(localPackage.stats));
        const remoteStatsSignature = JSON.stringify(normalizeLocalStats(remote.stats));
        if (remoteExists && !isDirty && statsHaveProgress(localPackage.stats) && localStatsSignature !== remoteStatsSignature) {
          merged.stats = mergeLocalStatsAdditive(merged.stats, localPackage.stats);
          needsUpsert = true;
        }
        if (remoteExists && atomicHasProgress(localPackage.atomicJokers) && JSON.stringify(localPackage.atomicJokers) !== JSON.stringify(remote.atomicJokers)) {
          merged.atomicJokers = mergeAtomicJokersAdditive(merged.atomicJokers, localPackage.atomicJokers);
          needsUpsert = true;
        }
        guest.sources.forEach(source => {
          merged.stats = mergeLocalStatsAdditive(merged.stats, source.stats);
          needsUpsert = true;
        });

        try {
          const legacyAtomicRaw = localStorage.getItem(ATOMIC_JOKER_STORAGE_BASE_KEY);
          if (legacyAtomicRaw && ATOMIC_JOKER_STORAGE_BASE_KEY !== atomicJokerStorageKey) {
            const legacyAtomic = normalizeAtomicJokerState(JSON.parse(legacyAtomicRaw));
            if (atomicHasProgress(legacyAtomic)) {
              merged.atomicJokers = mergeAtomicJokersAdditive(merged.atomicJokers, legacyAtomic);
              needsUpsert = true;
            }
          }
        } catch (_) {}
      }

      merged.questionTotal = Math.max(
        Number(merged.questionTotal) || 0,
        Number(remote.questionTotal) || 0,
        typeof getTotalQuestionCount === "function" ? getTotalQuestionCount() : 0
      );
      merged.syncedAt = new Date().toISOString();

      if (needsUpsert) await upsertAccountProgress(merged);
      writeAccountLocalMirror(merged);

      if (!migrationDone) {
        guest.keys.forEach(key => { try { localStorage.removeItem(key); } catch (_) {} });
        try {
          if (ATOMIC_JOKER_STORAGE_BASE_KEY !== atomicJokerStorageKey) localStorage.removeItem(ATOMIC_JOKER_STORAGE_BASE_KEY);
          localStorage.setItem(migrationKey, new Date().toISOString());
        } catch (_) {}
      }

      accountProgressSyncReady = true;
      accountProgressSyncUnavailable = false;
    } catch (error) {
      accountProgressSyncUnavailable = true;
      console.warn("Trajni profil nije dostupan. Lokalna igra nastavlja raditi:", error);
    }
  }


  function loadLocalStats() {
    try {
      localStats = normalizeLocalStats(JSON.parse(localStorage.getItem(localStatsKey) || "null"));
    } catch (_) {
      localStats = createEmptyLocalStats();
    }
  }

  function saveLocalStats() {
    try {
      localStats.updatedAt = new Date().toISOString();
      localStorage.setItem(localStatsKey, JSON.stringify(localStats));
      markAccountProgressDirty();
    } catch (error) {
      console.warn("Lokalna statistika nije spremljena:", error);
    }
    updatePlayerStatsUI();
    scheduleAccountProgressSync();
  }

  const RARITY_TOTALS = Object.freeze({ silver: 64, golden: 37, platinum: 20, legendary: 10 });
  const RARITY_ORDER = Object.freeze(["silver", "golden", "platinum", "legendary"]);


  const KNOWLEDGE_LEVELS = Object.freeze([
    { min: 0, max: 19, hr: "Početnik", en: "Beginner" },
    { min: 20, max: 99, hr: "Radoznalac", en: "Curious Mind" },
    { min: 100, max: 249, hr: "Istraživač", en: "Explorer" },
    { min: 250, max: 599, hr: "Poznavatelj", en: "Connoisseur" },
    { min: 600, max: 1499, hr: "Kvizaš", en: "Quizzer" },
    { min: 1500, max: 2999, hr: "Tragač", en: "Seeker" },
    { min: 3000, max: 6499, hr: "Znalac", en: "Knowledgeable" },
    { min: 6500, max: 9999, hr: "Kvizolog", en: "Quizologist" },
    { min: 10000, max: 14999, hr: "Lovac na znanje", en: "Knowledge Hunter" },
    { min: 15000, max: 24999, hr: "Kvizomajstor", en: "Quizmaster" },
    { min: 25000, max: 39999, hr: "Enciklopedija", en: "Encyclopedia" },
    { min: 40000, max: 64999, hr: "Polihistor", en: "Polymath" },
    { min: 65000, max: Infinity, hr: "IQ 5001", en: "IQ 5001" }
  ]);

  const CONTINUOUS_PLAY_THRESHOLDS = Object.freeze([60, 100, 150, 200, 500, 1000, 2000]);

  function achievementLanguage(hr, en) {
    return currentLang === "en" ? en : hr;
  }

  function getKnowledgeLevelIndex(totalCorrect = getCombinedKnowledgeStats().totalCorrect) {
    const points = Math.max(0, Number(totalCorrect) || 0);
    const index = KNOWLEDGE_LEVELS.findIndex(level => points >= level.min && points <= level.max);
    return index >= 0 ? index : KNOWLEDGE_LEVELS.length - 1;
  }

  function getKnowledgeLevelName(level) {
    return currentLang === "en" ? level.en : level.hr;
  }

  function getCollectedRareTotal() {
    return RARITY_ORDER.reduce((sum, rarity) => {
      const amount = Array.isArray(localStats.rareAnswers?.[rarity])
        ? localStats.rareAnswers[rarity].length
        : 0;
      return sum + amount;
    }, 0);
  }

  function markRareQuestionSeen(question) {
    if (currentMode === "daily30") return;
    const rarity = normalizeQuestionRarity(question);
    const key = getRareQuestionKey(question);
    if (!rarity || !key) return;
    if (!Array.isArray(localStats.rareSeenQuestionIds)) localStats.rareSeenQuestionIds = [];
    if (localStats.rareSeenQuestionIds.includes(key)) return;
    localStats.rareSeenQuestionIds.push(key);
    if (localStats.rareSeenQuestionIds.length > 2000) {
      localStats.rareSeenQuestionIds = localStats.rareSeenQuestionIds.slice(-2000);
    }
    saveLocalStats();
  }

  function registerKvizToGoShare() {
    localStats.shareCount = Math.max(0, Number(localStats.shareCount) || 0) + 1;
    saveLocalStats();
  }

  function stopLocalPlayClock() {
    if (localPlayClockIntervalId) {
      window.clearInterval(localPlayClockIntervalId);
      localPlayClockIntervalId = null;
    }
  }

  function updateLocalPlayClock(forceSave = false) {
    if (!localGameActive) return;
    if (!forceSave && document.visibilityState === "visible") currentGameContinuousSeconds += 1;
    const previousBest = Math.max(0, Number(localStats.maxContinuousPlaySeconds) || 0);
    if (currentGameContinuousSeconds <= previousBest) return;

    localStats.maxContinuousPlaySeconds = currentGameContinuousSeconds;
    const crossedMilestone = CONTINUOUS_PLAY_THRESHOLDS.some(
      threshold => previousBest < threshold && currentGameContinuousSeconds >= threshold
    );
    const saveCheckpoint = currentGameContinuousSeconds - lastContinuousSecondSaved >= 10;
    if (forceSave || crossedMilestone || saveCheckpoint) {
      lastContinuousSecondSaved = currentGameContinuousSeconds;
      saveLocalStats();
    }
  }

  function startLocalPlayClock() {
    stopLocalPlayClock();
    currentGameContinuousSeconds = 0;
    lastContinuousSecondSaved = 0;
    localPlayClockIntervalId = window.setInterval(() => updateLocalPlayClock(false), 1000);
  }

  function getAchievementCrownSvg() {
    return `
      <svg class="achievement-crown-svg" viewBox="0 0 64 52" aria-hidden="true">
        <defs>
          <linearGradient id="crownGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#fff0a6"/>
            <stop offset="0.38" stop-color="#facc15"/>
            <stop offset="1" stop-color="#b77908"/>
          </linearGradient>
        </defs>
        <path d="M8 17 20 29 32 9 44 29 56 17 51 42H13L8 17Z" fill="url(#crownGold)" stroke="#fff3b0" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="8" cy="15" r="4" fill="#facc15"/>
        <circle cx="32" cy="7" r="4" fill="#facc15"/>
        <circle cx="56" cy="15" r="4" fill="#facc15"/>
        <path d="M14 45h36" stroke="#facc15" stroke-width="5" stroke-linecap="round"/>
      </svg>`;
  }

  function makeAchievement(id, titleHr, titleEn, conditionHr, conditionEn, current, target) {
    const safeCurrent = Math.max(0, Number(current) || 0);
    const safeTarget = Math.max(1, Number(target) || 1);
    return {
      id,
      title: achievementLanguage(titleHr, titleEn),
      condition: achievementLanguage(conditionHr, conditionEn),
      current: safeCurrent,
      target: safeTarget,
      unlocked: safeCurrent >= safeTarget
    };
  }

  function buildAchievementGroups() {
    const groups = [];
    const overallStreak = getCombinedKnowledgeStats().longestStreak;
    const blitzBest = Math.max(0, Number(localStats.modeStats?.blitz60?.bestScore) || 0);
    const maxTime = Math.max(
      Math.max(0, Number(localStats.maxContinuousPlaySeconds) || 0),
      localGameActive ? currentGameContinuousSeconds : 0
    );
    const blitzGames = Math.max(0, Number(localStats.modeStats?.blitz60?.gamesPlayed) || 0);
    const relaxGames = Math.max(0, Number(localStats.modeStats?.relax?.gamesPlayed) || 0);
    const abcGames = Math.max(0, Number(localStats.modeStats?.abc?.gamesPlayed) || 0);
    const scrollGames = Math.max(0, Number(localStats.modeStats?.scroll?.gamesPlayed) || 0);
    const rareSeen = Array.isArray(localStats.rareSeenQuestionIds) ? localStats.rareSeenQuestionIds.length : 0;
    const rareCorrect = getCollectedRareTotal();
    const shares = Math.max(0, Number(localStats.shareCount) || 0);
    const atomicJokerState = loadAtomicJokerState();
    const letterJokerUses = Math.max(0, Number(atomicJokerState.uses?.letter) || 0);
    const anagramJokerUses = Math.max(0, Number(atomicJokerState.uses?.anagram) || 0);
    const revealJokerUses = Math.max(0, Number(atomicJokerState.uses?.reveal) || 0);

    const streakData = [
      [3, "Guuuraaj", "Keep It Going", "Odgovori 3 puta točno zaredom.", "Answer 3 questions correctly in a row."],
      [4, "Četiri u komadu", "Four in a Row", "Odgovori 4 puta točno zaredom.", "Answer 4 questions correctly in a row."],
      [5, "Petica bez kočenja", "Five Without Brakes", "Odgovori 5 puta točno zaredom.", "Answer 5 questions correctly in a row."],
      [7, "Sedmica znanja", "Lucky Seven", "Odgovori 7 puta točno zaredom.", "Answer 7 questions correctly in a row."],
      [10, "Deset bez greške", "Ten Without a Miss", "Odgovori 10 puta točno zaredom.", "Answer 10 questions correctly in a row."],
      [20, "Niz za pamćenje", "A Streak to Remember", "Odgovori 20 puta točno zaredom.", "Answer 20 questions correctly in a row."]
    ];
    groups.push({
      id: "streaks",
      title: achievementLanguage("Nizovi točnih odgovora", "Correct-answer streaks"),
      items: streakData.map(([target, hr, en, conditionHr, conditionEn]) =>
        makeAchievement(`streak-${target}`, hr, en, conditionHr, conditionEn, overallStreak, target)
      )
    });

    const blitzRoundData = [
      [3, "Prvi bljesak", "First Flash"],
      [5, "Brzih pet", "Fast Five"],
      [7, "Sedam u 60", "Seven in 60"],
      [10, "Dvoznamenkasti", "Double Digits"]
    ];
    groups.push({
      id: "blitz-round",
      title: achievementLanguage("Blitz rezultat u jednoj rundi", "Blitz score in one round"),
      items: blitzRoundData.map(([target, hr, en]) => makeAchievement(
        `blitz-round-${target}`,
        hr,
        en,
        `Ostvari ${target} točnih odgovora u jednoj Blitz rundi.`,
        `Score ${target} correct answers in one Blitz round.`,
        blitzBest,
        target
      ))
    });

    const timeData = [
      [60, "Jedna minuta bez stajanja", "One Minute Nonstop"],
      [100, "Stotka u komadu", "One Hundred Seconds"],
      [150, "Dugi dah", "Long Breath"],
      [200, "Bez kočenja", "No Brakes"],
      [500, "Kviz maratonac", "Quiz Marathoner"],
      [1000, "Tisuću sekundi", "One Thousand Seconds"],
      [2000, "Nezaustavljiv", "Unstoppable"]
    ];
    groups.push({
      id: "time",
      title: achievementLanguage("Igra bez prekida", "Uninterrupted play"),
      items: timeData.map(([target, hr, en]) => makeAchievement(
        `time-${target}`,
        hr,
        en,
        `Igraj bez prekida ${target} sekundi.`,
        `Play without interruption for ${target} seconds.`,
        maxTime,
        target
      ))
    });

    const makeGamesGroup = (id, titleHr, titleEn, current, modeHr, modeEn, thresholds = [1, 5, 10, 25, 50]) => ({
      id,
      title: achievementLanguage(titleHr, titleEn),
      items: thresholds.map(target => makeAchievement(
        `${id}-${target}`,
        target === 1 ? `Prvi ${modeHr}` : `${modeHr} ×${target}`,
        target === 1 ? `First ${modeEn}` : `${modeEn} ×${target}`,
        target === 1 ? `Odigraj prvu ${modeHr} partiju.` : `Odigraj ${target} ${modeHr} partija.`,
        target === 1 ? `Play your first ${modeEn} game.` : `Play ${target} ${modeEn} games.`,
        current,
        target
      ))
    });
    groups.push(makeGamesGroup(
      "blitz-games",
      "Odigrane Blitz partije",
      "Blitz games played",
      blitzGames,
      "Blitz",
      "Blitz",
      [1, 5, 10, 25, 50, 100, 250, 500]
    ));
    groups.push(makeGamesGroup("relax-games", "Odigrane partije Bez vremena", "No-timer games played", relaxGames, "Bez vremena", "No-timer"));
    groups.push(makeGamesGroup("abc-games", "Odigrane ABC partije", "ABC games played", abcGames, "ABC", "ABC", [1, 5, 10, 25, 50, 100, 250, 500]));
    groups.push(makeGamesGroup("scroll-games", "Odigrane Scroll partije", "Scroll games played", scrollGames, "Scroll", "Scroll", [1, 5, 10, 25, 50, 100, 250, 500]));
    groups.push({
      id: "multiplayer",
      title: achievementLanguage("Multiplayer", "Multiplayer"),
      items: [
        makeAchievement("multiplayer-play-1", "Prvi dvoboj", "First Duel", "Odigraj jednu Multiplayer partiju.", "Play one Multiplayer match.", multiplayerProfileStats.gamesPlayed, 1),
        makeAchievement("multiplayer-win-1", "Prva pobjeda", "First Victory", "Pobijedi u jednoj Multiplayer partiji.", "Win one Multiplayer match.", multiplayerProfileStats.wins, 1),
        makeAchievement("multiplayer-draw-1", "Bez pobjednika", "No Winner", "Odigraj jednu neriješenu Multiplayer partiju.", "Draw one Multiplayer match.", multiplayerProfileStats.draws, 1),
        makeAchievement("multiplayer-win-5", "Pet pobjeda", "Five Victories", "Ostvari 5 pobjeda u Multiplayeru.", "Win 5 Multiplayer matches.", multiplayerProfileStats.wins, 5),
        makeAchievement("multiplayer-win-10", "Deset pobjeda", "Ten Victories", "Ostvari 10 pobjeda u Multiplayeru.", "Win 10 Multiplayer matches.", multiplayerProfileStats.wins, 10),
        makeAchievement("multiplayer-win-50", "Pedeset pobjeda", "Fifty Victories", "Ostvari 50 pobjeda u Multiplayeru.", "Win 50 Multiplayer matches.", multiplayerProfileStats.wins, 50),
        makeAchievement("multiplayer-win-100", "Stotka", "One Hundred", "Ostvari 100 pobjeda u Multiplayeru.", "Win 100 Multiplayer matches.", multiplayerProfileStats.wins, 100),
        makeAchievement("multiplayer-win-500", "Petsto pobjeda", "Five Hundred Victories", "Ostvari 500 pobjeda u Multiplayeru.", "Win 500 Multiplayer matches.", multiplayerProfileStats.wins, 500),
        makeAchievement("multiplayer-win-1000", "Tisuću pobjeda", "One Thousand Victories", "Ostvari 1000 pobjeda u Multiplayeru.", "Win 1000 Multiplayer matches.", multiplayerProfileStats.wins, 1000)
      ]
    });

    const themeThresholds = [1, 5, 10, 20, 50];
    const themeTitlesHr = ["Prvi korak", "Povratnik", "Tema pod kožom", "Tematski znalac", "Majstor teme"];
    const themeTitlesEn = ["First Step", "Returning Player", "Under Your Skin", "Theme Expert", "Theme Master"];
    // Available topics stay the same on the menu and on each standalone game.
    const themeTopics = ABC_SOURCE_CONFIG.map(source => source.topic).filter(Boolean);
    themeTopics.forEach(topic => {
      const topicName = prettyThemeName(topic);
      const games = Math.max(0, Number(localStats.modeStats?.themed?.topicStats?.[topic]?.gamesPlayed) || 0);
      groups.push({
        id: `theme-${topic}`,
        title: topicName,
        items: themeThresholds.map((target, index) => makeAchievement(
          `theme-${topic}-${target}`,
          themeTitlesHr[index],
          themeTitlesEn[index],
          target === 1 ? `Odigraj prvi kviz iz teme ${topicName}.` : `Odigraj ${target} kvizova iz teme ${topicName}.`,
          target === 1 ? `Play your first ${topicName} quiz.` : `Play ${target} ${topicName} quizzes.`,
          games,
          target
        ))
      });
    });

    groups.push({
      id: "rare",
      title: achievementLanguage("Rijetka pitanja", "Rare questions"),
      items: [
        makeAchievement("rare-seen-1", "Nešto sjaji", "Something Shines", "Naiđi na prvo rijetko pitanje.", "Encounter your first rare question.", rareSeen, 1),
        makeAchievement("rare-correct-1", "Prvi dragulj", "First Gem", "Točno odgovori na jedno rijetko pitanje.", "Answer one rare question correctly.", rareCorrect, 1),
        makeAchievement("rare-correct-3", "Mala riznica", "Small Treasury", "Prikupi 3 rijetka odgovora.", "Collect 3 rare answers.", rareCorrect, 3),
        makeAchievement("rare-correct-5", "Pet dragulja", "Five Gems", "Prikupi 5 rijetkih odgovora.", "Collect 5 rare answers.", rareCorrect, 5),
        makeAchievement("rare-correct-10", "Lovac na rijetke", "Rare Hunter", "Prikupi 10 rijetkih odgovora.", "Collect 10 rare answers.", rareCorrect, 10),
        makeAchievement("rare-correct-25", "Rizničar znanja", "Keeper of Knowledge", "Prikupi 25 rijetkih odgovora.", "Collect 25 rare answers.", rareCorrect, 25)
      ]
    });

    groups.push({
      id: "atomic-jokers",
      title: achievementLanguage("Izvanredne krune", "Extraordinary crowns"),
      items: [
        makeAchievement(
          "atomic-letter-1",
          "Džoker zovi",
          "Call a Joker",
          "Iskoristi Slovni trag na aktivnom pitanju.",
          "Use the Letter Hint on the active question.",
          letterJokerUses,
          1
        ),
        makeAchievement(
          "atomic-anagram-1",
          "Premetaljkom do odgovora",
          "Answer by Anagram",
          "Iskoristi premetaljku na aktivnom pitanju.",
          "Use the anagram helper on the active question.",
          anagramJokerUses,
          1
        ),
        makeAchievement(
          "atomic-reveal-1",
          "Nema na čemu",
          "You're Welcome",
          "Iskoristi pomoć Nema na čemu na aktivnom pitanju.",
          "Use the You're Welcome helper on the active question.",
          revealJokerUses,
          1
        )
      ]
    });

    groups.push({
      id: "sharing",
      title: achievementLanguage("Širenje KvizToGo priče", "Sharing KvizToGo"),
      items: [
        makeAchievement("share-1", "Poznanik KvizToGo", "KvizToGo Acquaintance", "Podijeli pitanje ili rezultat jednom.", "Share a question or result once.", shares, 1),
        makeAchievement("share-10", "Prijatelj KvizToGo", "KvizToGo Friend", "Podijeli pitanje ili rezultat 10 puta.", "Share a question or result 10 times.", shares, 10),
        makeAchievement("share-20", "Legenda KvizToGo", "KvizToGo Legend", "Podijeli pitanje ili rezultat 20 puta.", "Share a question or result 20 times.", shares, 20)
      ]
    });

    return groups;
  }

  function renderKnowledgeLevels() {
    const points = getCombinedKnowledgeStats().totalCorrect;
    const currentIndex = getKnowledgeLevelIndex(points);
    const currentLevel = KNOWLEDGE_LEVELS[currentIndex];
    const nextLevel = KNOWLEDGE_LEVELS[currentIndex + 1] || null;
    const levelName = getKnowledgeLevelName(currentLevel);
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setText("player-level-title", achievementLanguage("Razina znanja", "Knowledge level"));
    setText("player-level-copy", achievementLanguage(
      "Svaki točan odgovor donosi jedan korak napretka.",
      "Every correct answer adds one step of progress."
    ));
    setText("player-level-chip", levelName);
    setText("player-level-name", levelName);
    setText("player-panel-level", levelName);
    setText("player-level-route-start", String(currentIndex + 1));
    const routeStart = document.getElementById("player-level-route-start");
    if (routeStart) routeStart.title = levelName;
    setText("player-level-points", achievementLanguage(
      `${points.toLocaleString("hr-HR")} točnih odgovora`,
      `${points.toLocaleString("en-GB")} correct answers`
    ));

    const fill = document.getElementById("player-level-progress-fill");
    if (nextLevel) {
      const nextName = getKnowledgeLevelName(nextLevel);
      const span = Math.max(1, nextLevel.min - currentLevel.min);
      const progressed = Math.max(0, points - currentLevel.min);
      const percent = Math.min(100, Math.round((progressed / span) * 100));
      const remaining = Math.max(0, nextLevel.min - points);
      setText("player-level-progress-label", achievementLanguage(
        `Napredak do razine ${nextName}`,
        `Progress to ${nextName}`
      ));
      setText("player-level-progress-value", `${points.toLocaleString(currentLang === "en" ? "en-GB" : "hr-HR")}/${nextLevel.min.toLocaleString(currentLang === "en" ? "en-GB" : "hr-HR")}`);
      setText("player-level-route-next", nextName);
      const routeNext = document.getElementById("player-level-route-next");
      if (routeNext) routeNext.title = achievementLanguage(`Sljedeća razina: ${nextName}`, `Next level: ${nextName}`);
      setText("player-level-remaining", achievementLanguage(
        `Još ${remaining.toLocaleString("hr-HR")} točnih odgovora do sljedeće razine.`,
        `${remaining.toLocaleString("en-GB")} more correct answers to the next level.`
      ));
      if (fill) {
        fill.style.width = "100%";
        fill.style.setProperty("--level-progress", `${percent}%`);
        fill.classList.toggle("is-complete", percent >= 100);
      }
    } else {
      setText("player-level-progress-label", achievementLanguage("Najviša razina", "Highest level"));
      setText("player-level-progress-value", "∞");
      setText("player-level-route-next", achievementLanguage("VRH", "TOP"));
      const routeNext = document.getElementById("player-level-route-next");
      if (routeNext) routeNext.title = achievementLanguage("Najviša razina", "Highest level");
      setText("player-level-remaining", achievementLanguage("Dosegnuo si vrh ljestvice.", "You reached the top of the ladder."));
      if (fill) {
        fill.style.width = "100%";
        fill.style.setProperty("--level-progress", "100%");
        fill.classList.add("is-complete");
      }
    }

    const toggle = document.getElementById("player-achievements-toggle");
    const toggleTitle = document.getElementById("player-achievements-toggle-title");
    const toggleSubtitle = document.getElementById("player-achievements-toggle-subtitle");
    if (toggleTitle) toggleTitle.textContent = achievementLanguage("Moja postignuća", "My achievements");
    if (toggleSubtitle) toggleSubtitle.textContent = achievementLanguage(
      `Razina ${levelName} · otvori razine, rijetke odgovore i krune`,
      `Level ${levelName} · open levels, rare answers and crowns`
    );
    if (toggle) toggle.setAttribute("aria-label", achievementLanguage("Otvori moja postignuća", "Open my achievements"));

    const list = document.getElementById("player-levels-list");
    if (list) {
      list.innerHTML = "";
      KNOWLEDGE_LEVELS.forEach((level, index) => {
        const row = document.createElement("div");
        row.className = "player-level-row";
        if (index < currentIndex) row.classList.add("completed");
        if (index === currentIndex) row.classList.add("current");
        const range = Number.isFinite(level.max)
          ? `${level.min.toLocaleString(currentLang === "en" ? "en-GB" : "hr-HR")}–${level.max.toLocaleString(currentLang === "en" ? "en-GB" : "hr-HR")}`
          : `${level.min.toLocaleString(currentLang === "en" ? "en-GB" : "hr-HR")}+`;
        const icon = index < currentIndex ? "✓" : index === currentIndex ? "●" : "○";
        row.innerHTML = `
          <span class="player-level-row-icon">${icon}</span>
          <span class="player-level-row-name">${escapeHtmlText(getKnowledgeLevelName(level))}</span>
          <span class="player-level-row-range">${escapeHtmlText(range)}</span>`;
        list.appendChild(row);
      });
    }

    const levelsToggle = document.getElementById("player-levels-toggle");
    if (levelsToggle) {
      const expanded = levelsToggle.getAttribute("aria-expanded") === "true";
      levelsToggle.textContent = achievementLanguage(
        expanded ? "Sakrij sve razine" : "Pogledaj sve razine",
        expanded ? "Hide all levels" : "View all levels"
      );
    }
  }

  function renderCrownAchievements() {
    const container = document.getElementById("achievement-groups");
    if (!container) return;
    const groups = [...buildAchievementGroups(),...(window.KTGProfileSpecial?.achievementGroups(currentSpecialPanel().stats,achievementLanguage,makeAchievement) || [])];
    const allItems = groups.flatMap(group => group.items);
    const unlockedCount = allItems.filter(item => item.unlocked).length;

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    setText("player-crowns-title", achievementLanguage("Krune postignuća", "Achievement crowns"));
    setText("player-crowns-copy", achievementLanguage(
      "Zaključane krune čekaju u tami. Otključane zasjaju zlatno.",
      "Locked crowns wait in the dark. Unlocked crowns shine gold."
    ));
    setText("player-crowns-total", `${unlockedCount}/${allItems.length}`);

    container.innerHTML = "";
    const crownSvg = getAchievementCrownSvg();
    groups.forEach(group => {
      const groupUnlocked = group.items.filter(item => item.unlocked).length;
      const section = document.createElement("section");
      section.className = "achievement-group";
      const title = document.createElement("div");
      title.className = "achievement-group-title";
      title.innerHTML = `<span>${escapeHtmlText(group.title)}</span><span class="achievement-group-count">${groupUnlocked}/${group.items.length}</span>`;
      const grid = document.createElement("div");
      grid.className = "achievement-crown-grid";

      group.items.forEach(item => {
        const card = document.createElement("article");
        card.className = `achievement-crown-card ${item.unlocked ? "unlocked" : "locked"}`;
        const progressText = item.pending ? "—" : item.unlocked
          ? achievementLanguage("Otključano", "Unlocked")
          : `${Math.min(item.current, item.target).toLocaleString(currentLang === "en" ? "en-GB" : "hr-HR")}/${item.target.toLocaleString(currentLang === "en" ? "en-GB" : "hr-HR")}`;
        card.innerHTML = `
          <div class="achievement-crown-wrap">${crownSvg}</div>
          <div class="achievement-crown-title">${escapeHtmlText(item.title)}</div>
          <div class="achievement-crown-condition">${escapeHtmlText(item.condition)}</div>
          <div class="achievement-crown-progress">${escapeHtmlText(progressText)}</div>`;
        grid.appendChild(card);
      });

      section.appendChild(title);
      section.appendChild(grid);
      container.appendChild(section);
    });
  }

  function renderAchievementsUI() {
    renderKnowledgeLevels();
    const achievementsDetails = document.getElementById("player-achievements-details");
    const crownContainer = document.getElementById("achievement-groups");
    if (achievementsDetails?.classList.contains("open") || !crownContainer?.children.length) {
      renderCrownAchievements();
    }
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    setText("collection-achievements-title", achievementLanguage("Kolekcionarska postignuća", "Collection achievements"));
    setText("collection-achievements-copy", achievementLanguage(
      "Krune povezane s Kviz kolekcijama stižu s tim načinom igre.",
      "Crowns linked to Quiz Collections will arrive with that mode."
    ));
  }

  function initAchievementsExperience() {
    const achievementsToggle = document.getElementById("player-achievements-toggle");
    const achievementsDetails = document.getElementById("player-achievements-details");
    if (achievementsToggle && achievementsDetails && achievementsToggle.dataset.ready !== "true") {
      achievementsToggle.dataset.ready = "true";
      achievementsToggle.addEventListener("click", () => {
        const expanded = achievementsToggle.getAttribute("aria-expanded") === "true";
        achievementsToggle.setAttribute("aria-expanded", String(!expanded));
        achievementsDetails.classList.toggle("open", !expanded);
        if (!expanded) renderAchievementsUI();
      });
    }

    const levelsToggle = document.getElementById("player-levels-toggle");
    const levelsDetails = document.getElementById("player-levels-details");
    if (levelsToggle && levelsDetails && levelsToggle.dataset.ready !== "true") {
      levelsToggle.dataset.ready = "true";
      levelsToggle.addEventListener("click", () => {
        const expanded = levelsToggle.getAttribute("aria-expanded") === "true";
        levelsToggle.setAttribute("aria-expanded", String(!expanded));
        levelsDetails.classList.toggle("open", !expanded);
        renderKnowledgeLevels();
      });
    }
    renderAchievementsUI();
  }

  function normalizeQuestionRarity(questionOrValue) {
    const raw = typeof questionOrValue === "object" && questionOrValue
      ? questionOrValue.rarity
      : questionOrValue;
    const value = String(raw || "").trim().toLowerCase();
    if (value === "gold") return "golden";
    return RARITY_ORDER.includes(value) ? value : null;
  }

  function getRarityLabelKey(rarity) {
    return rarity === "silver" ? "raritySilver"
      : rarity === "golden" ? "rarityGolden"
        : rarity === "platinum" ? "rarityPlatinum"
          : "rarityLegendary";
  }

  function getRareQuestionKey(question) {
    return String(question?.id ?? question?.question ?? "").trim();
  }

  function collectRareAnswer(question) {
    const rarity = normalizeQuestionRarity(question);
    const questionKey = getRareQuestionKey(question);
    if (!rarity || !questionKey) return null;
    if (!localStats.rareAnswers || typeof localStats.rareAnswers !== "object") {
      localStats.rareAnswers = createEmptyLocalStats().rareAnswers;
    }
    const collected = Array.isArray(localStats.rareAnswers[rarity])
      ? localStats.rareAnswers[rarity]
      : (localStats.rareAnswers[rarity] = []);
    if (collected.includes(questionKey)) return null;
    collected.push(questionKey);
    return rarity;
  }

  function getTotalQuestionCount() {
    // A topic page loads just its own bank. The profile denominator covers both full banks.
    return Number(document.body.dataset.questionTotal) || ALL_QUESTIONS.length + ALL_ABC_QUESTIONS.length;
  }

  function markLocalQuestionDiscovered(question) {
    if (currentMode === "daily30" && !currentDaily30CountsForProfile) return;
    if (!question) return;
    const key = String(question.id ?? question.question ?? "");
    if (!key || localStats.discoveredQuestionIds.includes(key)) return;
    localStats.discoveredQuestionIds.push(key);
    if (localStats.discoveredQuestionIds.length > 10000) {
      localStats.discoveredQuestionIds = localStats.discoveredQuestionIds.slice(-10000);
    }
    saveLocalStats();
  }

  function beginLocalGame() {
    currentGameHistory = [];
    currentGameStreak = 0;
    currentGameLongestStreak = 0;
    currentLocalGameMode = currentMode;
    currentLocalGameTheme = currentMode === "abc_themed" ? currentAbcTopic : currentThemeTopic;
    currentDaily30CountsForProfile = true;
    if (currentLocalGameMode === "daily30") {
      const dailyDate = window.KvizDaily30?.getActiveDate?.() || window.KvizDaily30?.getSelectedDate?.() || null;
      const dailyResults = window.KvizDaily30?.getResults?.() || {};
      currentDaily30CountsForProfile = Boolean(dailyDate && !dailyResults[dailyDate]);
    }
    localGameActive = true;
    if (currentLocalGameMode !== "daily30" || currentDaily30CountsForProfile) startLocalPlayClock();
    updateHistoryDownloadButton();
  }

  function recordLocalAnswer(question, userAnswer, result, skipped, selectedAnswerKey = null) {
    if (!localGameActive) beginLocalGame();
    const ok = !skipped && Boolean(result?.ok);
    const answers = Array.isArray(question?.answers) ? question.answers : [];
    const dailyOnly = currentLocalGameMode === "daily30";

    const countsForProfile = !dailyOnly || currentDaily30CountsForProfile;
    if (countsForProfile) {
      localStats.totalCorrect += ok ? 1 : 0;
      localStats.totalWrong += ok ? 0 : 1;
    }

    const newlyCollectedRarity = countsForProfile && ok ? collectRareAnswer(question) : null;

    if (ok) {
      currentGameStreak += 1;
      currentGameLongestStreak = Math.max(currentGameLongestStreak, currentGameStreak);
      if (!dailyOnly || currentDaily30CountsForProfile) {
        localStats.longestStreak = Math.max(localStats.longestStreak, currentGameStreak);
      }
    } else {
      currentGameStreak = 0;
    }

    currentGameHistory.push({
      id: question?.id ?? null,
      question: question?.question || tr("questionFallback"),
      topic: question?.topic || null,
      type: question?.type || null,
      image: question?.image || null,
      userAnswer: skipped ? "" : (userAnswer || ""),
      correctAnswer: answers[0] || playerText("noAnswer"),
      abcOptions: question?.type === "abc" && question.abcOptions ? { ...question.abcOptions } : null,
      selectedAnswerKey: question?.type === "abc" ? selectedAnswerKey : null,
      correctAnswerKey: question?.type === "abc" ? (question.correctAnswerKey || null) : null,
      isCorrect: ok,
      isExact: skipped ? false : Boolean(result?.exact),
      skipped: Boolean(skipped),
      rarity: normalizeQuestionRarity(question)
    });

    if (!dailyOnly || currentDaily30CountsForProfile) saveLocalStats();
    if (newlyCollectedRarity) {
      showKvizToast(formatPlayerText("rareCollectedToast", {
        rarity: playerText(getRarityLabelKey(newlyCollectedRarity))
      }));
    }
    updateHistoryDownloadButton();
  }

  function finalizeLocalGame(completed) {
    if (!localGameActive) return;
    if (currentLocalGameMode !== "daily30" || currentDaily30CountsForProfile) updateLocalPlayClock(true);
    stopLocalPlayClock();
    localGameActive = false;

    if (currentGameHistory.length > 0) {
      if (currentLocalGameMode === "daily30" && !currentDaily30CountsForProfile) return;
      const total = currentGameHistory.length;
      const correct = currentGameHistory.filter(item => item.isCorrect).length;
      const wrong = total - correct;
      const percent = Math.round((correct / total) * 100);
      localStats.gamesPlayed += 1;
      localStats.bestScore = Math.max(localStats.bestScore, correct);
      localStats.bestPercent = Math.max(localStats.bestPercent, percent);
      localStats.longestStreak = Math.max(localStats.longestStreak, currentGameLongestStreak);

      if (currentLocalGameMode === "daily30") {
        saveLocalStats();
        return;
      }

      const modeKey = String(currentLocalGameMode || "").startsWith("abc_")
      ? "abc"
      : currentLocalGameMode === "themed"
        ? "themed"
        : currentLocalGameMode === "relax"
          ? "relax"
          : "blitz60";
      const modeStats = localStats.modeStats[modeKey] || createEmptyModeStats();
      modeStats.gamesPlayed += 1;
      modeStats.totalCorrect += correct;
      modeStats.totalWrong += wrong;
      const isBetterGame = correct > modeStats.bestScore ||
        (correct === modeStats.bestScore && percent > modeStats.bestPercent) ||
        (correct === modeStats.bestScore && percent === modeStats.bestPercent && total > modeStats.bestTotal);
      if (isBetterGame) {
        modeStats.bestScore = correct;
        modeStats.bestTotal = total;
        modeStats.bestPercent = percent;
      }
      modeStats.longestStreak = Math.max(modeStats.longestStreak, currentGameLongestStreak);

      if (modeKey === "themed" && currentLocalGameTheme) {
        const topic = String(currentLocalGameTheme);
        if (!modeStats.themesPlayed.includes(topic)) modeStats.themesPlayed.push(topic);
        const topicStats = modeStats.topicStats[topic] || {
          gamesPlayed: 0,
          totalCorrect: 0,
          totalWrong: 0,
          bestScore: 0,
          bestPercent: 0
        };
        topicStats.gamesPlayed += 1;
        topicStats.totalCorrect += correct;
        topicStats.totalWrong += wrong;
        topicStats.bestScore = Math.max(topicStats.bestScore, correct);
        topicStats.bestPercent = Math.max(topicStats.bestPercent, percent);
        modeStats.topicStats[topic] = topicStats;
      }

      localStats.modeStats[modeKey] = modeStats;
      saveLocalStats();
      if (modeKey === "blitz60") blitzPercentileCache = null;
    }
  }

  function getInitials(name) {
    const value = String(name || "").trim();
    if (!value) return "👤";
    const parts = value.split(/\s+/).filter(Boolean);
    if (!parts.length) return "👤";
    return parts.slice(0, 2).map(part => part[0]?.toUpperCase() || "").join("") || "👤";
  }

  async function resolvePlayerIdentity() {
    getOrCreateGuestIdentity();
    playerIdentity = { isGuest: true, userId: null, name: getGuestDisplayName() };
    if (!supabaseClient) return;

    try {
      const { data } = await supabaseClient.auth.getSession();
      const user = data?.session?.user || null;
      if (!user) return;

      let name =
        user.user_metadata?.username ||
        user.user_metadata?.user_name ||
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split("@")[0] ||
        "Korisnik";

      try {
        const { data: profile } = await supabaseClient
          .from("profiles")
          .select("username")
          .eq("id", user.id)
          .maybeSingle();
        if (profile?.username) name = profile.username;
      } catch (_) {}

      playerIdentity = { isGuest: false, userId: user.id, name };
    } catch (error) {
      console.warn("Identitet igrača nije učitan:", error);
    }
  }

  const QUIZ_COLLECTIONS = [
    { id: "japanska-umjetnost", titleKey: "collectionJapaneseArt", questions: 20, available: false },
    { id: "talijanska-moda", titleKey: "collectionItalianFashion", questions: 20, available: false },
    { id: "gnk-dinamo-zagreb", titleKey: "collectionDinamo", questions: 20, available: false }
  ];

  let activeCollectionFilter = "all";
  let blitzPercentileCache = null;
  let blitzPercentileLoading = false;

  function getModeAccuracy(stats) {
    const answered = (stats?.totalCorrect || 0) + (stats?.totalWrong || 0);
    return answered ? Math.round(((stats?.totalCorrect || 0) / answered) * 100) : 0;
  }

  function getCollectionProgress() {
    const completed = new Set(localStats.collectionStats?.completedIds || []);
    const collected = QUIZ_COLLECTIONS.filter(item => completed.has(item.id)).length;
    const total = QUIZ_COLLECTIONS.length;
    return {
      collected,
      total,
      percent: total ? Math.round((collected / total) * 100) : 0
    };
  }

  function getOnlineDaily30ProfileStats() {
    const empty = { gamesPlayed:0, totalCorrect:0, totalWrong:0, bestScore:0, bestTotal:0, bestPercent:0, longestStreak:0 };
    let results = {};
    try { results = window.KvizDaily30?.getResults?.() || {}; } catch (_) { return empty; }
    const official = Object.values(results).filter(r => r && r.official === true && /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || "")));
    if (!official.length) return empty;
    let totalCorrect=0,totalWrong=0,bestScore=0,bestTotal=0,bestPercent=0;
    official.forEach(r => {
      const score=Math.max(0,Number(r.score)||0), total=Math.max(score,Number(r.total)||30), pct=total?Math.round(score/total*100):0;
      totalCorrect += score; totalWrong += Math.max(0,total-score);
      if (pct > bestPercent || (pct === bestPercent && score > bestScore)) { bestPercent=pct; bestScore=score; bestTotal=total; }
    });
    let longestStreak=0;
    try { longestStreak=Math.max(0,Number(window.KvizDaily30Achievements?.getStats?.()?.bestStreak)||0); } catch (_) {}
    return { gamesPlayed:official.length,totalCorrect,totalWrong,bestScore,bestTotal,bestPercent,longestStreak };
  }

  function updatePlayerStatsUI() {
    const combined = getCombinedKnowledgeStats();
    const totalAnswered = combined.totalCorrect + combined.totalWrong;
    const average = totalAnswered ? Math.round((combined.totalCorrect / totalAnswered) * 100) : 0;
    const totalQuestions = getTotalQuestionCount() + 70 + 70 + 600 + 600;
    const discovered = combined.discoveredQuestionIds.length;
    const knowledgePercent = totalQuestions ? Math.min(100, Math.round((discovered / totalQuestions) * 100)) : 0;
    const blitz = localStats.modeStats.blitz60;
    const relax = localStats.modeStats.relax;
    const themed = localStats.modeStats.themed;
    const abc = localStats.modeStats.abc;

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    const percentText = percent => formatPlayerText("successLine", { percent });
    const setModeStats = (prefix, stats) => {
      const answered = (stats?.totalCorrect || 0) + (stats?.totalWrong || 0);
      const accuracy = getModeAccuracy(stats);
      const bestScore = Math.max(0, Number(stats?.bestScore) || 0);
      const bestTotal = Math.max(0, Number(stats?.bestTotal) || 0);
      const bestPercent = Math.max(0, Number(stats?.bestPercent) || 0);
      setText(`${prefix}-total-result`, `${stats?.totalCorrect || 0}/${answered}`);
      setText(`${prefix}-total-percent`, percentText(accuracy));
      setText(`${prefix}-best-result`, `${bestScore}/${bestTotal}`);
      setText(`${prefix}-best-percent`, percentText(bestPercent));
      setText(`${prefix}-games-played`, stats?.gamesPlayed || 0);
      setText(`${prefix}-longest-streak`, stats?.longestStreak || 0);
    };

    setText("stat-overall-result", `${combined.totalCorrect}/${totalAnswered}`);
    setText("stat-overall-result-percent", percentText(average));
    setText("stat-longest-streak", combined.longestStreak);
    setText("stat-games-played", combined.gamesPlayed);
    setText("stat-discovered", totalQuestions ? `${discovered}/${totalQuestions}` : discovered);
    setText("knowledge-progress-value", totalQuestions ? `${discovered}/${totalQuestions}` : discovered);

    const knowledgeFill = document.getElementById("knowledge-progress-fill");
    if (knowledgeFill) knowledgeFill.style.width = knowledgePercent + "%";

    setModeStats("blitz", blitz);
    setModeStats("relax", relax);
    setModeStats("themed", themed);
    setModeStats("daily30", getOnlineDaily30ProfileStats());
    setText("multiplayer-games-played", multiplayerProfileStats.gamesPlayed);
    setText("multiplayer-wins", multiplayerProfileStats.wins);
    setText("multiplayer-draws", multiplayerProfileStats.draws);
    setText("multiplayer-losses", multiplayerProfileStats.losses);
    setText("multiplayer-games-label", achievementLanguage("Odigrano", "Played"));
    setText("multiplayer-wins-label", achievementLanguage("Pobjede", "Wins"));
    setText("multiplayer-draws-label", achievementLanguage("Neriješeno", "Draws"));
    setText("multiplayer-losses-label", achievementLanguage("Porazi", "Losses"));
    setText("profile-multiplayer-title", "Multiplayer");
    setText("profile-multiplayer-copy", achievementLanguage("Tvoja statistika 1 na 1 dvoboja.", "Your 1v1 match statistics."));
    const daily30English = document.documentElement.lang === "en";
    setText("profile-daily30-title", daily30English ? "Daily 30" : "Dnevnih 30");
    setText("profile-daily30-copy", daily30English ? "Only Daily 30 quizzes played on their live day are counted." : "Broje se samo dnevni kvizovi odigrani na dan kada su aktivni.");
    setText("daily30-result-label", daily30English ? "Total score" : "Ukupni rezultat");
    setText("daily30-best-label", daily30English ? "Best game" : "Najbolja partija");
    setText("daily30-games-label", daily30English ? "Days played" : "Odigrano dana");
    setText("daily30-streak-label", daily30English ? "Longest correct streak" : "Najduži niz točnih");
    setText("themed-topics-chip", formatPlayerText("themesCount", { count: themed.themesPlayed.length }));

    let rareCollectedTotal = 0;
    let rareAvailableTotal = 0;
    RARITY_ORDER.forEach(rarity => {
      const collected = Math.min(
        RARITY_TOTALS[rarity],
        Array.isArray(localStats.rareAnswers?.[rarity]) ? localStats.rareAnswers[rarity].length : 0
      );
      rareCollectedTotal += collected;
      rareAvailableTotal += RARITY_TOTALS[rarity];
      setText(`rare-${rarity}-value`, `${collected}/${RARITY_TOTALS[rarity]}`);
    });
    setText("player-rare-total", `${rareCollectedTotal}/${rareAvailableTotal}`);

    if (document.getElementById("player-panel")?.classList.contains("open")) renderSpecialPanel();
    renderAchievementsUI();
    updateBlitzPercentileNote();
  }

  function updateBlitzPercentileNote() {
    const note = document.getElementById("blitz-percentile-note");
    if (!note) return;
    const bestScore = localStats.modeStats.blitz60.bestScore;

    note.hidden = false;
    if (!bestScore) {
      note.textContent = playerText("blitzRankNeedGame");
      return;
    }
    if (blitzPercentileLoading) {
      note.textContent = playerText("blitzRankLoading");
      return;
    }
    if (blitzPercentileCache?.bestScore === bestScore && Number.isFinite(blitzPercentileCache.top)) {
      note.textContent = formatPlayerText("blitzRankTemplate", {
        top: blitzPercentileCache.top,
        count: blitzPercentileCache.count
      });
      return;
    }
    note.textContent = playerText("blitzRankLoading");
  }

  async function loadBlitzPercentile() {
    const bestScore = localStats.modeStats.blitz60.bestScore;
    updateBlitzPercentileNote();
    if (!bestScore || !supabaseClient || blitzPercentileLoading) return;
    if (blitzPercentileCache?.bestScore === bestScore) return;

    blitzPercentileLoading = true;
    updateBlitzPercentileNote();
    try {
      const { data, error } = await supabaseClient
        .from("quiz_plays")
        .select("correct_answers")
        .eq("quiz_mode", "blitz60")
        .eq("completed", true)
        .not("correct_answers", "is", null)
        .limit(5000);
      if (error) throw error;
      const scores = (data || [])
        .map(item => Number(item.correct_answers))
        .filter(Number.isFinite);
      if (!scores.length) throw new Error("No Blitz results");
      const strictlyBetter = scores.filter(score => score > bestScore).length;
      const top = Math.max(1, Math.min(100, Math.round(((strictlyBetter + 1) / scores.length) * 100)));
      blitzPercentileCache = { bestScore, top, count: scores.length };
    } catch (error) {
      console.warn("Blitz usporedba nije učitana:", error);
      blitzPercentileCache = { bestScore, unavailable: true };
    } finally {
      blitzPercentileLoading = false;

      if (blitzPercentileCache?.unavailable && note) {
        note.hidden = false;
        note.textContent = playerText("blitzRankUnavailable");
      } else {
        updateBlitzPercentileNote();
      }
    }
  }

  function getCollectionItemStatus(item) {
    const completedIds = new Set(localStats.collectionStats?.completedIds || []);
    if (completedIds.has(item.id)) return "completed";
    return item.available ? "not-played" : "upcoming";
  }

  function renderCollectionGrid() {
    const grid = document.getElementById("collection-grid");
    if (!grid) return;
    grid.innerHTML = "";

    QUIZ_COLLECTIONS
      .filter(item => {
        const status = getCollectionItemStatus(item);
        if (activeCollectionFilter === "completed") return status === "completed";
        if (activeCollectionFilter === "not-played") return status !== "completed";
        return true;
      })
      .forEach(item => {
        const status = getCollectionItemStatus(item);
        const best = Number(localStats.collectionStats?.bestScores?.[item.id]) || 0;
        const attempts = Number(localStats.collectionStats?.attempts?.[item.id]) || 0;
        const card = document.createElement("article");
        card.className = `collection-item ${status}`;

        const statusText = status === "completed"
          ? playerText("collectionStatusCompleted")
          : status === "not-played"
            ? playerText("collectionStatusNotPlayed")
            : playerText("collectionStatusUpcoming");

        const detailLines = [playerText("collectionQuestions")];
        if (status === "completed") {
          detailLines.push(formatPlayerText("collectionBest", { score: best }));
          detailLines.push(formatPlayerText("collectionAttempts", { count: attempts }));
        }

        card.innerHTML = `
          <div class="collection-item-title">${escapeHtmlText(playerText(item.titleKey))}</div>
          <div class="collection-item-meta">${detailLines.map(escapeHtmlText).join("<br>")}</div>
          <div class="collection-item-status">${escapeHtmlText(statusText)}</div>
        `;
        grid.appendChild(card);
      });
  }

  function openCollectionModal() {
    closePlayerPanel();
    const modal = document.getElementById("collection-modal");
    const backdrop = document.getElementById("collection-modal-backdrop");
    if (!modal || !backdrop) return;
    renderCollectionGrid();
    modal.classList.add("open");
    backdrop.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("collection-modal-open");
  }

  function closeCollectionModal() {
    const modal = document.getElementById("collection-modal");
    const backdrop = document.getElementById("collection-modal-backdrop");
    if (!modal || !backdrop) return;
    modal.classList.remove("open");
    backdrop.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("collection-modal-open");
  }

  function initCollectionExperience() {
    document.querySelectorAll(".collection-open-btn").forEach(button => {
      button.addEventListener("click", openCollectionModal);
    });
    document.getElementById("collection-modal-close")?.addEventListener("click", closeCollectionModal);
    document.getElementById("collection-modal-backdrop")?.addEventListener("click", closeCollectionModal);
    document.querySelectorAll("[data-collection-filter]").forEach(button => {
      button.addEventListener("click", () => {
        activeCollectionFilter = button.getAttribute("data-collection-filter") || "all";
        document.querySelectorAll("[data-collection-filter]").forEach(item => {
          item.classList.toggle("active", item === button);
        });
        renderCollectionGrid();
      });
    });
  }

  function updatePlayedGamesToggleText() {
    const button = document.getElementById("player-games-toggle");
    const label = document.getElementById("player-games-toggle-label");
    if (!button || !label) return;
    const expanded = button.getAttribute("aria-expanded") === "true";
    label.textContent = playerText(expanded ? "hidePlayedGamesOverview" : "playedGamesOverview");
  }

  function initPlayedGamesToggle() {
    const button = document.getElementById("player-games-toggle");
    const details = document.getElementById("player-games-details");
    if (!button || !details || button.dataset.ready === "true") return;
    button.dataset.ready = "true";
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      details.classList.toggle("open", !expanded);
      updatePlayedGamesToggleText();
    });
    updatePlayedGamesToggleText();
  }

  function refreshPlayerExperienceLanguage() {
    const name = playerIdentity.isGuest ? getGuestDisplayName() : playerIdentity.name;
    const initials = playerIdentity.isGuest ? "👤" : getInitials(name);
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setText("player-fab-label", name);
    setText("player-fab-core", initials);
    setText("player-panel-name", name);
    setText("player-panel-avatar", initials);
    setText("player-panel-subtitle", playerText("deviceSaved"));
    setText("player-rare-title", playerText("rareAnswers"));
    setText("player-rare-copy", playerText("rareCopy"));
    setText("rare-silver-label", playerText("raritySilver"));
    setText("rare-golden-label", playerText("rarityGolden"));
    setText("rare-platinum-label", playerText("rarityPlatinum"));
    setText("rare-legendary-label", playerText("rarityLegendary"));

    setText("player-overview-title", playerText("overview"));
    setText("player-overview-copy", playerText("overviewCopy"));
    setText("player-overview-chip", playerText("total"));
    setText("stat-result-label", playerText("result"));
    setText("stat-streak-label", playerText("longestCorrectStreak"));
    setText("stat-games-label", playerText("overallGames"));
    setText("stat-discovered-label", playerText("discovered"));
    setText("knowledge-progress-label", playerText("knowledgeProgress"));

    setText("profile-blitz-title", playerText("blitzTitle"));
    setText("profile-blitz-copy", playerText("blitzCopy"));
    setText("blitz-result-label", playerText("totalResult"));
    setText("blitz-record-label", playerText("blitzRecord"));
    setText("blitz-games-label", playerText("games"));
    setText("blitz-streak-label", playerText("longestCorrectStreak"));

    setText("profile-relax-title", playerText("relaxTitle"));
    setText("profile-relax-copy", playerText("relaxCopy"));
    setText("relax-result-label", playerText("totalResult"));
    setText("relax-best-label", playerText("bestGame"));
    setText("relax-games-label", playerText("games"));
    setText("relax-streak-label", playerText("longestCorrectStreak"));

    setText("profile-themed-title", playerText("themedTitle"));
    setText("profile-themed-copy", playerText("themedCopy"));
    setText("themed-result-label", playerText("totalResult"));
    setText("themed-best-label", playerText("bestGame"));
    setText("themed-games-label", playerText("games"));
    setText("themed-streak-label", playerText("longestCorrectStreak"));

    setText("profile-collection-title", playerText("collectionTitle"));
    setText("profile-collection-copy", playerText("collectionCopy"));
    setText("profile-collection-chip", playerText("comingSoon"));
    setText("profile-multiplayer-title", playerText("multiplayerTitle"));
    setText("profile-multiplayer-copy", playerText("multiplayerCopy"));
    
    updatePlayedGamesToggleText();

    setText("download-history-btn", playerText("downloadHistory"));
    setText("history-download-note", playerText("downloadHistoryNote"));
    setText("share-result-btn", playerText("shareResultButton"));

    const fab = document.getElementById("player-fab");
    if (fab) fab.setAttribute("aria-label", playerText("openStats"));
    const close = document.getElementById("player-panel-close");
    if (close) close.setAttribute("aria-label", playerText("close"));
    const collectionClose = document.getElementById("collection-modal-close");
    if (collectionClose) collectionClose.setAttribute("aria-label", playerText("close"));

    const loginNote = document.getElementById("player-login-note");
    if (loginNote) {
      if (playerIdentity.isGuest) {
        loginNote.hidden = false;
        loginNote.innerHTML = `<strong>${escapeHtmlText(playerText("guestHeading"))}</strong>${escapeHtmlText(playerText("signInNote"))}<br><a href="login.html?redirect=profil.html&saveProgress=1">${escapeHtmlText(playerText("signIn"))}</a>`;
      } else {
        loginNote.hidden = true;
        loginNote.innerHTML = "";
      }
    }

    document.querySelectorAll(".history-share-text").forEach(el => { el.textContent = playerText("sharePrompt"); });
    document.querySelectorAll(".history-share-btn").forEach(el => { el.textContent = playerText("shareButton"); });
    if (currentQuestion) applyQuestionRarityUI(currentQuestion);
    updateAtomicJokerToolkitUI();
    updatePlayerStatsUI();
  }

  function escapeHtmlText(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function openPlayerPanel() {
    const panel = document.getElementById("player-panel");
    const backdrop = document.getElementById("player-panel-backdrop");
    if (!panel || !backdrop) return;
    panel.classList.add("open");
    backdrop.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    document.body.classList.add("player-panel-open");
    const history = document.getElementById("floating-group-history");
    if (history && !history.dataset.historyReady) {
      history.dataset.historyReady = "true";
      history.addEventListener("toggle", () => { if (history.open) void loadSpecialPanelHistory(); });
    }
    renderSpecialPanel();
    void loadSpecialPanelStats();
    void loadBlitzPercentile();
  }

  function closePlayerPanel() {
    const panel = document.getElementById("player-panel");
    const backdrop = document.getElementById("player-panel-backdrop");
    if (!panel || !backdrop) return;
    panel.classList.remove("open");
    backdrop.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("player-panel-open");
  }

  // Keep the menu unobstructed on phones. A saved or dragged button remains floating.
  document.querySelector(".kt-heading")?.prepend(document.getElementById("player-fab-wrap"));

  function restorePlayerFabPosition() {
    const wrap = document.getElementById("player-fab-wrap");
    if (!wrap) return;
    try {
      const pos = JSON.parse(localStorage.getItem(PLAYER_FAB_POSITION_KEY) || "null");
      if (!pos || !Number.isFinite(pos.left) || !Number.isFinite(pos.top)) return;
      const maxLeft = Math.max(8, window.innerWidth - wrap.offsetWidth - 8);
      const maxTop = Math.max(72, window.innerHeight - wrap.offsetHeight - 8);
      wrap.classList.add("moved");
      wrap.style.left = Math.min(maxLeft, Math.max(8, pos.left)) + "px";
      wrap.style.top = Math.min(maxTop, Math.max(72, pos.top)) + "px";
      wrap.style.right = "auto";
      wrap.style.bottom = "auto";
    } catch (_) {}
  }

  function clampAndSavePlayerFabPosition() {
    const wrap = document.getElementById("player-fab-wrap");
    if (!wrap?.classList.contains("moved") || !wrap.offsetWidth) return;
    const rect = wrap.getBoundingClientRect();
    const left = Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - rect.width - 8));
    const top = Math.min(Math.max(72, rect.top), Math.max(72, window.innerHeight - rect.height - 8));
    wrap.style.left = left + "px";
    wrap.style.top = top + "px";
    wrap.style.right = "auto";
    wrap.style.bottom = "auto";
    try { localStorage.setItem(PLAYER_FAB_POSITION_KEY, JSON.stringify({ left, top })); } catch (_) {}
  }

  function initPlayerFabDrag() {
    const wrap = document.getElementById("player-fab-wrap");
    const button = document.getElementById("player-fab");
    if (!wrap || !button) return;

    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let startTop = 0;
    let moved = false;

    button.addEventListener("pointerdown", event => {
      pointerId = event.pointerId;
      const rect = wrap.getBoundingClientRect();
      startX = event.clientX;
      startY = event.clientY;
      startLeft = rect.left;
      startTop = rect.top;
      moved = false;
      button.setPointerCapture(pointerId);
    });

    button.addEventListener("pointermove", event => {
      if (event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.abs(dx) + Math.abs(dy) > 7) moved = true;
      if (!moved) return;
      wrap.classList.add("moved");
      wrap.style.right = "auto";
      wrap.style.bottom = "auto";
      const maxLeft = Math.max(8, window.innerWidth - wrap.offsetWidth - 8);
      const maxTop = Math.max(72, window.innerHeight - wrap.offsetHeight - 8);
      wrap.style.left = Math.min(maxLeft, Math.max(8, startLeft + dx)) + "px";
      wrap.style.top = Math.min(maxTop, Math.max(72, startTop + dy)) + "px";
    });

    const finish = event => {
      if (event.pointerId !== pointerId) return;
      try { button.releasePointerCapture(pointerId); } catch (_) {}
      pointerId = null;
      if (moved) {
        clampAndSavePlayerFabPosition();
        window.setTimeout(() => { moved = false; }, 0);
      } else {
        openPlayerPanel();
      }
    };

    button.addEventListener("pointerup", finish);
    button.addEventListener("pointercancel", finish);
    window.addEventListener("resize", clampAndSavePlayerFabPosition);
  }

  function showKvizToast(message) {
    const toast = document.getElementById("kviz-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    if (toastTimerId) window.clearTimeout(toastTimerId);
    toastTimerId = window.setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function updateHistoryDownloadButton() {
    const hasHistory = currentGameHistory.length > 0;
    const downloadBtn = document.getElementById("download-history-btn");
    const shareBtn = document.getElementById("share-result-btn");
    if (downloadBtn) downloadBtn.disabled = !hasHistory;
    if (shareBtn) shareBtn.disabled = !hasHistory;
  }

  function wrapTextLines(ctx, text, maxWidth) {
    const rawWords = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    if (!rawWords.length) return [""];

    const words = [];
    rawWords.forEach(word => {
      if (ctx.measureText(word).width <= maxWidth) {
        words.push(word);
        return;
      }

      let chunk = "";
      Array.from(word).forEach(char => {
        const test = chunk + char;
        if (chunk && ctx.measureText(test).width > maxWidth) {
          words.push(chunk);
          chunk = char;
        } else {
          chunk = test;
        }
      });
      if (chunk) words.push(chunk);
    });

    const lines = [];
    let line = "";
    words.forEach(word => {
      const test = line ? line + " " + word : word;
      if (!line || ctx.measureText(test).width <= maxWidth) {
        line = test;
      } else {
        lines.push(line);
        line = word;
      }
    });
    if (line) lines.push(line);
    return lines.length ? lines : [""];
  }

  function roundRectPath(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function drawBrand(ctx, x, y, fontSize) {
    ctx.font = `900 ${fontSize}px Inter, Arial, sans-serif`;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Kviz", x, y);
    const w1 = ctx.measureText("Kviz").width;
    ctx.fillStyle = "#2f80ff";
    ctx.fillText("To", x + w1, y);
    const w2 = ctx.measureText("To").width;
    ctx.fillStyle = "#22c55e";
    ctx.fillText("Go", x + w1 + w2, y);
  }

  async function loadCanvasImage(src) {
    if (!src) return null;
    return new Promise(resolve => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function createQuestionShareBlob(question) {
    const width = 1080;
    const height = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas nije dostupan.");

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#0b1220");
    gradient.addColorStop(0.58, "#132138");
    gradient.addColorStop(1, "#0b1d19");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(47,128,255,0.13)";
    ctx.beginPath(); ctx.arc(120, 120, 260, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(34,197,94,0.10)";
    ctx.beginPath(); ctx.arc(980, 1240, 300, 0, Math.PI * 2); ctx.fill();

    drawBrand(ctx, 74, 108, 62);

    ctx.fillStyle = "#a8b3c7";
    ctx.font = "800 26px Inter, Arial, sans-serif";
    ctx.fillText(playerText("challenge"), 76, 172);

    let cardTop = 225;
    let cardHeight = 870;
    const image = await loadCanvasImage(question.image);

    roundRectPath(ctx, 62, cardTop, width - 124, cardHeight, 34);
    ctx.fillStyle = "rgba(16,27,45,0.96)";
    ctx.fill();
    ctx.strokeStyle = "rgba(47,128,255,0.50)";
    ctx.lineWidth = 3;
    ctx.stroke();

    let cursorY = cardTop + 72;
    if (image) {
      const maxW = width - 220;
      const maxH = 390;
      const scale = Math.min(maxW / image.width, maxH / image.height);
      const drawW = image.width * scale;
      const drawH = image.height * scale;
      const x = (width - drawW) / 2;
      roundRectPath(ctx, x, cursorY, drawW, drawH, 20);
      ctx.save(); ctx.clip(); ctx.drawImage(image, x, cursorY, drawW, drawH); ctx.restore();
      cursorY += drawH + 62;
    } else {
      ctx.fillStyle = "#2f80ff";
      ctx.font = "900 66px Inter, Arial, sans-serif";
      ctx.fillText("?", 78, cursorY + 20);
      cursorY += 72;
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 43px Inter, Arial, sans-serif";
    ctx.textBaseline = "top";
    const lines = wrapTextLines(ctx, question.question || tr("questionFallback"), width - 240);
    const lineHeight = 58;
    const maxLines = image ? 7 : 11;
    lines.slice(0, maxLines).forEach((line, index) => {
      ctx.fillText(line, 120, cursorY + index * lineHeight);
    });

    ctx.fillStyle = "#d8e8ff";
    ctx.font = "800 28px Inter, Arial, sans-serif";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(playerText("questionCardFooter"), 76, 1190);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 24px Inter, Arial, sans-serif";
    ctx.fillText("kviztogo.com", 76, 1250);

    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Slika nije izrađena.")), "image/png", 0.95);
    });
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function shareQuestionAsImage(question) {
    try {
      const blob = await createQuestionShareBlob(question);
      const file = new File([blob], `kviztogo-pitanje-${question.id || Date.now()}.png`, { type: "image/png" });
      const shareData = {
        title: playerText("shareTitle"),
        text: playerText("shareMessage"),
        files: [file]
      };

      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share(shareData);
        registerKvizToGoShare();
        showKvizToast(playerText("shareSuccess"));
      } else {
        downloadBlob(blob, file.name);
        await copyShareTextToClipboard(playerText("shareMessage"));
        registerKvizToGoShare();
        showKvizToast(playerText("shareFallback"));
      }
    } catch (error) {
      if (error?.name === "AbortError") return;
      console.error("Dijeljenje pitanja nije uspjelo:", error);
      await copyShareTextToClipboard(playerText("shareMessage"));
      registerKvizToGoShare();
      showKvizToast(playerText("shareFallback"));
    }
  }

  function buildHistoryShareBox(questionSnapshot) {
    const box = document.createElement("div");
    box.className = "history-share-box";

    const text = document.createElement("div");
    text.className = "history-share-text";
    text.textContent = playerText("sharePrompt");

    const button = document.createElement("button");
    button.type = "button";
    button.className = "history-share-btn";
    button.textContent = playerText("shareButton");
    button.addEventListener("click", () => void shareQuestionAsImage(questionSnapshot));

    box.appendChild(text);
    box.appendChild(button);
    return box;
  }

  function calculateHistoryLayout(ctx, items, contentWidth) {
    const questionTextWidth = contentWidth - 68;
    const answerTextWidth = contentWidth - 110;

    return items.map((item, index) => {
      ctx.font = "900 31px Inter, Arial, sans-serif";
      const qLines = wrapTextLines(ctx, `${index + 1}. ${item.question}`, questionTextWidth);

      ctx.font = "700 24px Inter, Arial, sans-serif";
      const userLines = wrapTextLines(
        ctx,
        `${playerText("yourAnswer")}: ${item.skipped ? playerText("skipped") : (item.userAnswer || playerText("noAnswer"))}`,
        answerTextWidth
      );
      const correctLines = wrapTextLines(
        ctx,
        `${playerText("correctAnswer")}: ${item.correctAnswer || playerText("noAnswer")}`,
        answerTextWidth
      );

      const abcLines = item.abcOptions
        ? Object.entries(item.abcOptions).flatMap(([key, value]) => wrapTextLines(ctx, `${key}: ${value}`, answerTextWidth))
        : [];

      const height = 103 + qLines.length * 42 + userLines.length * 34 + correctLines.length * 34 + (abcLines.length ? 18 + abcLines.length * 30 : 0);
      return { item, qLines, userLines, correctLines, abcLines, height: Math.max(190, height) };
    });
  }

  async function createHistoryBlob() {
    if (!currentGameHistory.length) throw new Error(playerText("nothingToDownload"));
    const logicalWidth = 1080;
    const margin = 64;
    const contentWidth = logicalWidth - margin * 2;
    const measureCanvas = document.createElement("canvas");
    const measureCtx = measureCanvas.getContext("2d");
    if (!measureCtx) throw new Error("Canvas nije dostupan.");

    const layout = calculateHistoryLayout(measureCtx, currentGameHistory, contentWidth);
    const headerHeight = 300;
    const footerHeight = 110;
    const gap = 22;
    const logicalHeight = headerHeight + footerHeight + layout.reduce((sum, row) => sum + row.height + gap, 0);
    const maxPhysicalHeight = 16000;
    const scale = Math.min(1, maxPhysicalHeight / logicalHeight);

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(540, Math.round(logicalWidth * scale));
    canvas.height = Math.max(1, Math.round(logicalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas nije dostupan.");
    ctx.scale(scale, scale);

    const gradient = ctx.createLinearGradient(0, 0, logicalWidth, logicalHeight);
    gradient.addColorStop(0, "#0b1220");
    gradient.addColorStop(0.55, "#101b2d");
    gradient.addColorStop(1, "#0b1818");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, logicalWidth, logicalHeight);

    drawBrand(ctx, margin, 98, 58);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 42px Inter, Arial, sans-serif";
    ctx.fillText(playerText("historyTitle"), margin, 168);

    const correct = currentGameHistory.filter(item => item.isCorrect).length;
    const total = currentGameHistory.length;
    const percent = total ? Math.round((correct / total) * 100) : 0;
    ctx.fillStyle = "#d8e8ff";
    ctx.font = "800 28px Inter, Arial, sans-serif";
    ctx.fillText(`${playerText("score")}: ${correct}/${total}  •  ${percent}% ${playerText("success")}`, margin, 222);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 22px Inter, Arial, sans-serif";
    ctx.fillText(new Date().toLocaleString(currentLang === "en" ? "en-GB" : "hr-HR"), margin, 260);

    let y = headerHeight;
    layout.forEach(row => {
      roundRectPath(ctx, margin, y, contentWidth, row.height, 24);
      ctx.fillStyle = "rgba(22,34,53,0.97)";
      ctx.fill();
      ctx.strokeStyle = row.item.isCorrect ? "rgba(34,197,94,0.62)" : "rgba(239,68,68,0.58)";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.save();
      roundRectPath(ctx, margin + 3, y + 3, contentWidth - 6, row.height - 6, 21);
      ctx.clip();

      let lineY = y + 34;
      ctx.textBaseline = "top";
      ctx.font = "900 31px Inter, Arial, sans-serif";
      ctx.fillStyle = "#ffffff";
      row.qLines.forEach(line => { ctx.fillText(line, margin + 34, lineY); lineY += 42; });

      lineY += 12;
      ctx.font = "700 24px Inter, Arial, sans-serif";
      ctx.fillStyle = row.item.isCorrect ? "#80e9a4" : "#fca5a5";
      const verdict = row.item.isCorrect ? "✓" : "✗";
      ctx.fillText(verdict, margin + 34, lineY);

      ctx.fillStyle = "#dbe5f4";
      row.userLines.forEach(line => { ctx.fillText(line, margin + 76, lineY); lineY += 34; });
      lineY += 4;
      ctx.fillStyle = "#a8b3c7";
      row.correctLines.forEach(line => { ctx.fillText(line, margin + 76, lineY); lineY += 34; });
      if (row.abcLines.length) {
        lineY += 8;
        ctx.fillStyle = "#8ea4c4";
        ctx.font = "700 22px Inter, Arial, sans-serif";
        row.abcLines.forEach(line => { ctx.fillText(line, margin + 76, lineY); lineY += 30; });
      }
      ctx.restore();
      y += row.height + gap;
    });

    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 22px Inter, Arial, sans-serif";
    ctx.fillText("kviztogo.com", margin, logicalHeight - 48);

    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Slika povijesti nije izrađena.")), "image/png", 0.93);
    });
  }

  async function downloadFullHistory() {
    if (!currentGameHistory.length) {
      showKvizToast(playerText("nothingToDownload"));
      return;
    }
    const button = document.getElementById("download-history-btn");
    if (button) button.disabled = true;
    try {
      const blob = await createHistoryBlob();
      const now = new Date();
      const pad = value => String(value).padStart(2, "0");
      const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
      downloadBlob(blob, `kviztogo-povijest-${timestamp}.png`);
      showKvizToast(playerText("historyReady"));
    } catch (error) {
      console.error("Preuzimanje povijesti nije uspjelo:", error);
      showKvizToast(error?.message || playerText("nothingToDownload"));
    } finally {
      updateHistoryDownloadButton();
    }
  }

  function getCurrentResultSummary() {
    const total = currentGameHistory.length;
    const correct = currentGameHistory.filter(item => item.isCorrect).length;
    const wrong = Math.max(0, total - correct);
    const percent = total ? Math.round((correct / total) * 100) : 0;
    return { total, correct, wrong, percent };
  }

  function getResultShareMessage(summary) {
    return playerText("shareResultMessage")
      .replace("{score}", `${summary.correct}/${summary.total}`)
      .replace("{percent}", String(summary.percent));
  }

  async function createResultShareBlob() {
    if (!currentGameHistory.length) throw new Error(playerText("nothingToDownload"));

    const width = 1080;
    const height = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas nije dostupan.");

    const summary = getCurrentResultSummary();
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#0b1220");
    gradient.addColorStop(0.58, "#132138");
    gradient.addColorStop(1, "#0b1d19");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(47,128,255,0.14)";
    ctx.beginPath(); ctx.arc(120, 120, 280, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(34,197,94,0.12)";
    ctx.beginPath(); ctx.arc(980, 1240, 330, 0, Math.PI * 2); ctx.fill();

    drawBrand(ctx, 74, 110, 64);

    ctx.fillStyle = "#a8b3c7";
    ctx.font = "850 27px Inter, Arial, sans-serif";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(playerText("shareResultHeading"), 76, 184);

    roundRectPath(ctx, 62, 236, width - 124, 810, 38);
    ctx.fillStyle = "rgba(16,27,45,0.96)";
    ctx.fill();
    ctx.strokeStyle = "rgba(47,128,255,0.52)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = "950 176px Inter, Arial, sans-serif";
    ctx.fillText(`${summary.correct}/${summary.total}`, width / 2, 510);

    ctx.fillStyle = "#d8e8ff";
    ctx.font = "850 42px Inter, Arial, sans-serif";
    ctx.fillText(`${summary.percent}% ${playerText("success")}`, width / 2, 645);

    const chipY = 750;
    const chipW = 340;
    const chipH = 112;
    const gap = 34;
    const leftX = (width - chipW * 2 - gap) / 2;

    roundRectPath(ctx, leftX, chipY, chipW, chipH, 26);
    ctx.fillStyle = "rgba(34,197,94,0.15)";
    ctx.fill();
    ctx.strokeStyle = "rgba(34,197,94,0.62)";
    ctx.lineWidth = 2;
    ctx.stroke();

    roundRectPath(ctx, leftX + chipW + gap, chipY, chipW, chipH, 26);
    ctx.fillStyle = "rgba(239,68,68,0.13)";
    ctx.fill();
    ctx.strokeStyle = "rgba(239,68,68,0.58)";
    ctx.stroke();

    ctx.font = "900 34px Inter, Arial, sans-serif";
    ctx.fillStyle = "#80e9a4";
    ctx.fillText(`✓ ${summary.correct} ${playerText("shareResultCorrect")}`, leftX + chipW / 2, chipY + chipH / 2);
    ctx.fillStyle = "#fca5a5";
    ctx.fillText(`✗ ${summary.wrong} ${playerText("shareResultWrong")}`, leftX + chipW + gap + chipW / 2, chipY + chipH / 2);

    ctx.fillStyle = "#ffffff";
    ctx.font = "850 34px Inter, Arial, sans-serif";
    const ctaLines = wrapTextLines(ctx, playerText("shareResultCta"), width - 260);
    ctaLines.forEach((line, index) => ctx.fillText(line, width / 2, 940 + index * 46));

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 25px Inter, Arial, sans-serif";
    ctx.fillText("kviztogo.com/online-kviz", 76, 1238);

    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Slika rezultata nije izrađena.")), "image/png", 0.95);
    });
  }

  async function copyShareTextToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    return false;
  }

  async function shareCurrentResult() {
    if (!currentGameHistory.length) {
      showKvizToast(playerText("nothingToDownload"));
      return;
    }

    const button = document.getElementById("share-result-btn");
    if (button) button.disabled = true;

    try {
      const summary = getCurrentResultSummary();
      const text = getResultShareMessage(summary);
      const blob = await createResultShareBlob();
      const file = new File([blob], `kviztogo-rezultat-${new Date().toISOString().slice(0, 10)}.png`, { type: "image/png" });
      const fileShareData = {
        title: playerText("shareResultTitle"),
        text,
        files: [file]
      };

      const canShareFile = Boolean(
        navigator.share &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      );

      if (canShareFile) {
        await navigator.share(fileShareData);
        registerKvizToGoShare();
        showKvizToast(playerText("shareResultSuccess"));
      } else if (navigator.share) {
        await navigator.share({ title: playerText("shareResultTitle"), text });
        registerKvizToGoShare();
        showKvizToast(playerText("shareResultSuccess"));
      } else {
        downloadBlob(blob, file.name);
        await copyShareTextToClipboard(text);
        registerKvizToGoShare();
        showKvizToast(playerText("shareResultFallback"));
      }
    } catch (error) {
      if (error?.name === "AbortError") return;
      console.error("Dijeljenje rezultata nije uspjelo:", error);
      try {
        const summary = getCurrentResultSummary();
        await copyShareTextToClipboard(getResultShareMessage(summary));
        registerKvizToGoShare();
      } catch (_) {}
      showKvizToast(playerText("shareResultFallback"));
    } finally {
      updateHistoryDownloadButton();
    }
  }

  async function initPlayerExperience() {
    await resolvePlayerIdentity();
    localStatsKey = playerIdentity.isGuest
      ? `${LOCAL_STATS_BASE_KEY}:guest:${getOrCreateGuestIdentity().id}`
      : `${LOCAL_STATS_BASE_KEY}:${playerIdentity.userId}`;
    atomicJokerStorageKey = playerIdentity.isGuest
      ? `${ATOMIC_JOKER_STORAGE_BASE_KEY}:guest:${getOrCreateGuestIdentity().id}`
      : `${ATOMIC_JOKER_STORAGE_BASE_KEY}:${playerIdentity.userId}`;
    if (playerIdentity.isGuest) {
      migrateLegacyGuestStats();
      try {
        if (!localStorage.getItem(atomicJokerStorageKey) && localStorage.getItem(ATOMIC_JOKER_STORAGE_BASE_KEY)) {
          localStorage.setItem(atomicJokerStorageKey, localStorage.getItem(ATOMIC_JOKER_STORAGE_BASE_KEY));
        }
      } catch (_) {}
    }
    loadLocalStats();
    await loadMultiplayerProfileStats();
    await initializeAccountProgressSync();
    refreshPlayerExperienceLanguage();
    updateHistoryDownloadButton();
    restorePlayerFabPosition();
    initPlayerFabDrag();
    initPlayedGamesToggle();
    initAchievementsExperience();
    initCollectionExperience();

    document.getElementById("player-panel-close")?.addEventListener("click", closePlayerPanel);
    document.getElementById("player-panel-backdrop")?.addEventListener("click", closePlayerPanel);
    document.getElementById("download-history-btn")?.addEventListener("click", () => void downloadFullHistory());
    document.getElementById("share-result-btn")?.addEventListener("click", () => void shareCurrentResult());
    document.addEventListener("keydown", event => { if (event.key === "Escape") { closePlayerPanel(); closeCollectionModal(); } });
    window.addEventListener("beforeunload", () => finalizeLocalGame(false));
  }

  /* ------------------ SUPABASE STATISTIKA IGRANJA ------------------ */

  let activeQuizPlayId = null;
  let activeQuizStartedAt = null;
  let activeQuizSessionId = null;
  let pendingOpening = null;

  /* Aktivno vrijeme: ne broji pozadinski tab/ugaseni ekran ni vise od 5 min bez odgovora ili preskoka. */
  const QUIZ_TRACKING_IDLE_MS = 5 * 60 * 1000;
  let activeQuizActiveMs = 0;
  let activeQuizLastTickAt = null;
  let activeQuizLastInteractionAt = null;
  let activeQuizPageVisible = document.visibilityState === "visible";

  function syncActiveQuizTime(now = Date.now()) {
    if (!activeQuizStartedAt || !activeQuizLastTickAt) return;

    if (activeQuizPageVisible && activeQuizLastInteractionAt) {
      const activeUntil = activeQuizLastInteractionAt + QUIZ_TRACKING_IDLE_MS;
      const countedUntil = Math.min(now, activeUntil);
      if (countedUntil > activeQuizLastTickAt) {
        activeQuizActiveMs += countedUntil - activeQuizLastTickAt;
      }
    }

    activeQuizLastTickAt = now;
  }

  function markQuizTrackingInteraction() {
    if (!activeQuizStartedAt) return;
    const now = Date.now();
    syncActiveQuizTime(now);
    activeQuizLastInteractionAt = now;
    activeQuizLastTickAt = now;
  }

  function getActiveQuizDurationSeconds() {
    syncActiveQuizTime(Date.now());
    return Math.max(0, Math.round(activeQuizActiveMs / 1000));
  }

  // Dnevnih 30 koristi isto aktivno vrijeme kao opca statistika.
  window.KvizGetActiveQuizDurationSeconds = getActiveQuizDurationSeconds;

  function resetActiveQuizTimeTracking() {
    activeQuizActiveMs = 0;
    activeQuizLastTickAt = null;
    activeQuizLastInteractionAt = null;
  }

  document.addEventListener("visibilitychange", () => {
    const now = Date.now();
    syncActiveQuizTime(now);
    activeQuizPageVisible = document.visibilityState === "visible";
    activeQuizLastTickAt = now;
  });

  function makeQuizSessionId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "quiz-" + Date.now() + "-" + Math.random().toString(36).slice(2);
  }

  function getTrackingTopic() {
    if (currentMode === "themed" && currentThemeTopic) return currentThemeTopic;
    if (currentMode === "abc_themed" && currentAbcTopic) return currentAbcTopic;
    return null;
  }

  function getTrackingQuizMode() {
    return isAbcMode() ? "abc" : currentMode;
  }

  function getTrackedQuestionText(question) {
    if (isAbcMode() || question?.type === "abc") {
      const topic = String(question?.topic || getTrackingTopic() || "Svaštara").trim();
      return `ABC · ${topic} · ${question?.question || ""}`;
    }
    return question?.question || "";
  }

  async function startQuizTracking() {
    if (!supabaseClient) return;
    /* Ako je prethodna igra ostala otvorena, označi je kao napuštenu. */
    if (activeQuizPlayId) {
      await finishQuizTracking(false);
    }
    activeQuizStartedAt = Date.now();
    activeQuizSessionId = makeQuizSessionId();
    const sessionId = activeQuizSessionId;
    activeQuizActiveMs = 0;
    activeQuizLastTickAt = activeQuizStartedAt;
    activeQuizLastInteractionAt = activeQuizStartedAt;
    activeQuizPageVisible = document.visibilityState === "visible";

    try {
      const { data: authData } = await supabaseClient.auth.getSession();
      const userId = authData?.session?.user?.id || null;

      const { data, error } = await supabaseClient
        .from("quiz_plays")
        .insert({
          user_id: userId,
          session_id: sessionId,
          quiz_mode: getTrackingQuizMode(),
          topic: getTrackingTopic(),
          correct_answers: 0,
          wrong_answers: 0,
          completed: false
        })
        .select("id")
        .single();

      if (error) throw error;
      const playId = data?.id ?? null;
      if (activeQuizSessionId === sessionId) activeQuizPlayId = playId;
      return playId;
    } catch (error) {
      if (activeQuizSessionId === sessionId) activeQuizPlayId = null;
      console.warn("Statistika kviza nije spremljena:", error);
    }
  }

  async function saveQuizAnswer(question, userAnswer, result, skipped) {
    if (!supabaseClient || !question || !activeQuizSessionId) return;
    const sessionId = activeQuizSessionId;
    const playId = activeQuizPlayId;
    const opening = pendingOpening;

    try {
      const linkedPlay = opening ? await opening : playId;
      if (opening && !linkedPlay) return;
      const { data: authData } = await supabaseClient.auth.getSession();
      const userId = authData?.session?.user?.id || null;
      const answers = Array.isArray(question.answers) ? question.answers : [];

      const { error } = await supabaseClient
        .from("quiz_answers")
        .insert({
          quiz_play_id: linkedPlay ?? (sessionId === activeQuizSessionId ? activeQuizPlayId : null),
          session_id: sessionId,
          user_id: userId,
          question_id: question.id != null ? String(question.id) : null,
          question_text: getTrackedQuestionText(question),
          question_topic: question.topic || getTrackingTopic() || null,
          question_type: isAbcMode() ? "abc" : (question.type || null),
          quiz_mode: getTrackingQuizMode(),
          selected_theme: getTrackingTopic(),
          user_answer: skipped ? null : (userAnswer || ""),
          correct_answer: answers[0] || null,
          matched_answer: result?.matched || null,
          is_correct: skipped ? false : Boolean(result?.ok),
          is_exact: skipped ? false : Boolean(result?.exact),
          was_skipped: Boolean(skipped),
          match_reason: skipped ? "skipped" : (result?.reason || null),
          language: currentLang
        });

      if (error) throw error;
    } catch (error) {
      console.warn("Odgovor na kviz pitanje nije spremljen:", error);
    }
  }

  async function saveQuestionVote(question, vote) {
    if (!supabaseClient || !question || !activeQuizSessionId || !["like", "dislike"].includes(vote)) return false;

    try {
      const { data: authData } = await supabaseClient.auth.getSession();
      const userId = authData?.session?.user?.id || null;
      const answers = Array.isArray(question.answers) ? question.answers : [];

      const { error } = await supabaseClient
        .from("quiz_question_votes")
        .insert({
          quiz_play_id: activeQuizPlayId,
          session_id: activeQuizSessionId,
          user_id: userId,
          question_id: question.id != null ? String(question.id) : null,
          question_text: question.question || "",
          correct_answer: answers[0] || null,
          question_topic: question.topic || null,
          quiz_mode: getTrackingQuizMode(),
          selected_theme: getTrackingTopic(),
          vote,
          language: currentLang
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.warn("Ocjena kviz pitanja nije spremljena:", error);
      return false;
    }
  }

  async function updateQuizTracking() {
    if (!supabaseClient || !activeQuizPlayId || !activeQuizStartedAt) return;

    const durationSeconds = getActiveQuizDurationSeconds();

    try {
      const { error } = await supabaseClient
        .from("quiz_plays")
        .update({
          duration_seconds: durationSeconds,
          correct_answers: scoreCorrect,
          wrong_answers: scoreWrong
        })
        .eq("id", activeQuizPlayId);

      if (error) throw error;
    } catch (error) {
      console.warn("Ažuriranje statistike kviza nije uspjelo:", error);
    }
  }

  async function finishQuizTracking(completed) {
    const opening = pendingOpening;
    pendingOpening = null;
    if (!supabaseClient) {
      activeQuizPlayId = null;
      activeQuizStartedAt = null;
      activeQuizSessionId = null;
      resetActiveQuizTimeTracking();
      return;
    }
    if ((!activeQuizPlayId && !opening) || !activeQuizStartedAt) {
      activeQuizPlayId = null;
      activeQuizStartedAt = null;
      activeQuizSessionId = null;
      resetActiveQuizTimeTracking();
      return;
    }

    const playId = activeQuizPlayId;
    const correct = scoreCorrect, wrong = scoreWrong;
    const durationSeconds = getActiveQuizDurationSeconds();

    /* Odmah očisti lokalno stanje kako se zapis ne bi zatvorio dvaput. */
    activeQuizPlayId = null;
    activeQuizStartedAt = null;
    activeQuizSessionId = null;
    resetActiveQuizTimeTracking();

    const finishedAt = new Date().toISOString();
    try {
      const linkedPlay = opening ? await opening : playId;
      if (!linkedPlay) return;
      const { error } = await supabaseClient
        .from("quiz_plays")
        .update({
          finished_at: finishedAt,
          duration_seconds: durationSeconds,
          correct_answers: correct,
          wrong_answers: wrong,
          completed: Boolean(completed)
        })
        .eq("id", linkedPlay);

      if (error) throw error;
    } catch (error) {
      console.warn("Završna statistika kviza nije spremljena:", error);
    }
  }

  /* ------------------ INIT ------------------ */

  document.addEventListener("DOMContentLoaded", async () => {
    initLanguageSwitch();
    initHowToggle();
    initYear();
    const playable = currentMode !== "menu";
    if (playable) {
      initQuizSelectionFocus();
      initAtomicJokerToolkit();
      syncAnswerModeUI();
      resetTimerForMode();
      updateModeLabel();
      updateScoreUI();
      setQuizInteractionEnabled(false);
    }
    const questions = playable ? loadQuestionsFromJson() : Promise.resolve(true);
    await initPlayerExperience();
    window.KvizDaily30?.setPlayerContext?.(playerIdentity);
    if (document.getElementById("daily30-countdown") || currentMode === "daily30") {
      await window.KvizDaily30?.initOnline?.();
    }
    if (currentMode === "daily30") window.KvizDaily30?.onModeSelected?.();
    if (playable) {
      if (!await questions) {
        const text = document.getElementById("question-text");
        text.textContent = currentLang === "en" ? "Questions could not be loaded. Reload the page to retry." :
          "Pitanja se nisu učitala. Osvježi stranicu za novi pokušaj.";
        return;
      }
      initButtons();
      gameReady = true;
      setStartButtonState(false);
      updateModeLabel();
      setQuizInteractionEnabled(true);
      updateTimerUI();
      const opening = window.KvizNext?.take(currentAbcTopic, ALL_ABC_QUESTIONS);
      if (opening) launchRound(opening);
      else showNextQuizzes();
    }
    window.KvizLeaderboards?.refreshAll?.();
  });

  function initYear() {
    const y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ------------------ MOBITEL FIX: TIPKOVNICA ------------------ */

  function updateKeyboardSafeSpace() {
    const vv = window.visualViewport;
    const visualHeight = vv ? vv.height : window.innerHeight;
    const keyboardSpace = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;

    const visualOffsetTop = vv ? vv.offsetTop : 0;
    document.documentElement.style.setProperty("--visual-height", visualHeight + "px");
    document.documentElement.style.setProperty("--visual-offset-top", visualOffsetTop + "px");
    document.documentElement.style.setProperty("--keyboard-safe-space", keyboardSpace + "px");
    const header = document.querySelector(".site-header");
    if (header) {
      document.documentElement.style.setProperty("--quiz-header-height", Math.ceil(header.getBoundingClientRect().height) + "px");
    }
    const keyboardOpen = !isAbcMode() && (keyboardSpace > 80 || document.activeElement === document.getElementById("answer-input"));
    document.documentElement.style.setProperty("--quiz-bottom-inset", keyboardOpen ? "0px" : "env(safe-area-inset-bottom, 0px)");
  }

  function isMobileQuizLayout() {
    return window.matchMedia && window.matchMedia("(max-width: 768px)").matches;
  }

  let quizMobileReturnScroll = null;

  function activateQuizPlayingLayout() {
    updateKeyboardSafeSpace();
    const enteringMobileGame = isMobileQuizLayout() && quizMobileReturnScroll === null;
    if (enteringMobileGame) quizMobileReturnScroll = window.scrollY;
    document.body.classList.add("quiz-playing");
    document.documentElement.classList.toggle("quiz-mobile-playing", isMobileQuizLayout());
    if (isAbcMode()) document.body.classList.remove("keyboard-active");
    updateKeyboardSafeSpace();
    if (enteringMobileGame) {
      const grid = document.querySelector(".quiz-main-grid");
      if (grid) grid.scrollTop = 0;
    }
  }

  function focusAnswerInputSoon() {
    if (isAbcMode()) return;
    const input = document.getElementById("answer-input");
    const focusInput = () => {
      if (!input || input.disabled || !currentQuestion || quizFinished ||
          document.getElementById("btn-start")?.dataset.quizState !== "running" || isAbcMode()) return;
      activateQuizPlayingLayout();
      document.body.classList.add("keyboard-active");
      if (document.activeElement !== input) input.focus({ preventScroll: true });
      updateKeyboardSafeSpace();
    };
    // Prvi fokus mora biti sinkron s klikom za mobilne preglednike.
    focusInput();
    if (input && document.activeElement !== input) window.setTimeout(focusInput, 80);
  }

  function closeMobileQuizFocus() {
    const input = document.getElementById("answer-input");
    if (input) input.blur();

    document.body.classList.remove("quiz-playing", "keyboard-active", "quiz-results-visible");
    document.documentElement.classList.remove("quiz-mobile-playing");
    document.documentElement.style.setProperty("--keyboard-safe-space", "0px");
    const returnScroll = quizMobileReturnScroll;
    quizMobileReturnScroll = null;
    if (returnScroll !== null) {
      requestAnimationFrame(() => {
        if (!document.body.classList.contains("quiz-playing")) {
          window.scrollTo({ top: returnScroll, behavior: "instant" });
        }
      });
    }
  }

  function centerQuizCardForAbc() {
    const card = document.getElementById("quiz-card");
    if (!card) return;
    if (!isMobileQuizLayout()) {
      window.setTimeout(() => {
        card.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
      }, 80);
      return;
    }
    document.getElementById("answer-input")?.blur();
    activateQuizPlayingLayout();
  }

  function focusQuizCardAfterSelection() {
    const card = document.getElementById("quiz-card");
    if (!card) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (document.body.classList.contains("quiz-playing")) return;
        const header = document.querySelector(".site-header");
        const headerBottom = header?.getBoundingClientRect().bottom || 0;
        const cardTop = card.getBoundingClientRect().top;
        const targetY = Math.max(0, window.scrollY + cardTop - headerBottom - 8);
        window.scrollTo({ top: targetY, behavior: "smooth" });
      });
    });
  }

  function initQuizSelectionFocus() {
    if (document.documentElement.dataset.quizSelectionFocusReady === "true") return;
    document.documentElement.dataset.quizSelectionFocusReady = "true";

    document.addEventListener("click", (event) => {
      const target = event.target?.closest?.(
        "#daily30-current-choice, .daily30-day"
      );
      if (!target) return;

      if (target.matches(".daily30-day") && target.disabled) return;

      focusQuizCardAfterSelection();
    });
  }

  function refreshQuizViewport() {
    updateKeyboardSafeSpace();
    document.documentElement.classList.toggle("quiz-mobile-playing",
      document.body.classList.contains("quiz-playing") && isMobileQuizLayout());
  }

  // Na vrlo niskom zaslonu pomakni samo zajednicki prozor koliko treba
  // da polje odgovora ostane dostupno nakon otvaranja tipkovnice.
  let previousQuizViewportHeight = window.visualViewport?.height || window.innerHeight;
  function resizeQuizViewport() {
    const height = window.visualViewport?.height || window.innerHeight;
    const shrank = height < previousQuizViewportHeight - 1;
    previousQuizViewportHeight = height;
    refreshQuizViewport();
    if (!shrank || !isMobileQuizLayout() || !document.body.classList.contains("quiz-playing")) return;
    const input = document.getElementById("answer-input");
    const grid = document.querySelector(".quiz-main-grid");
    if (!grid || !input || document.activeElement !== input) return;
    requestAnimationFrame(() => {
      if (!document.body.classList.contains("quiz-playing") || document.activeElement !== input) return;
      const card = document.getElementById("quiz-card");
      if (card) {
        const overflow = input.getBoundingClientRect().bottom - card.getBoundingClientRect().bottom + 8;
        if (overflow > 0) card.scrollTop += overflow;
      }
      const overflow = input.getBoundingClientRect().bottom - grid.getBoundingClientRect().bottom + 8;
      if (overflow > 0) grid.scrollTop += overflow;
    });
  }

  window.addEventListener("resize", resizeQuizViewport);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", resizeQuizViewport);
    window.visualViewport.addEventListener("scroll", refreshQuizViewport);
  }

  /* ------------------ LOAD QUESTIONS (JSON) ------------------ */

  function normalizeAbcQuestion(question, index, source) {
    const options = question?.answers;
    const correctKey = String(question?.correct_answer || "").trim().toUpperCase();
    const optionKeys = ["A", "B", "C"];
    const validOptions = options && !Array.isArray(options) && optionKeys.every(key => {
      return typeof options[key] === "string" && options[key].trim().length > 0;
    });
    if (!question?.question || !validOptions || !optionKeys.includes(correctKey)) {
      throw new Error(`Neispravno ABC pitanje: ${source.url} #${index + 1}`);
    }

    const topic = source.topic || ((question.topic && String(question.topic).trim()) ? String(question.topic).trim() : "Ostalo");
    return {
      id: `abc-${source.key}-${question.id ?? index}`,
      type: "abc",
      difficulty: typeof question.difficulty === "number" ? question.difficulty : 1,
      topic,
      question: question.question,
      answers: [options[correctKey]],
      abcOptions: { A: options.A, B: options.B, C: options.C },
      correctAnswerKey: correctKey,
      abcThemeEligible: Boolean(source.topic),
      image: question.image || null,
      rarity: normalizeQuestionRarity(question.rarity)
    };
  }

  // Keep original bank order, question IDs and topic aliases. Shared history and
  // achievements rely on these IDs even when a player opens a direct link.
  const OPEN_BANKS = [
    ["questions-blitz", "blitz", null],
    ["FloraFauna", "flora", "FloraFauna"],
    ["Film", "film", "Film"], ["Glazba", "glazba", "Glazba"],
    ["AntickiRim", "antickiRim", "AntickiRim"],
    ["AmerickiPredsjednici", "americkiPredsjednici", "AmerickiPredsjednici"],
    ["Zemljopis", "zemljopis", "Zemljopis"], ["Nogomet", "nogomet", "Nogomet"],
    ["Znanost", "znanost", "Znanost"], ["Knjizevnost", "knjizevnost", "Knjizevnost"], ["Umjetnost", "umjetnost", "Umjetnost"],
    ["povijest", "povijest", "Povijest"], ["Gaming", "gaming", "Gaming"],
    ["Moreplovci", "moreplovci", "Moreplovci"], ["Sport", "sport", "Sport"],
    ["Svastara", "svastara", "svastara"], ["Brendovi", "brendovi", "Brendovi"],
    ["Showbiz", "showbiz", "Showbiz"]
  ];

  async function readBank(url) {
    const response = await fetch(url, { cache: "no-cache" });
    if (!response.ok) throw new Error(url + " (" + response.status + ")");
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Neispravna baza " + url);
    return data;
  }

  async function loadQuestionsFromJson() {
    if (currentMode === "daily30") return Boolean(window.KvizDaily30);
    try {
      if (isAbcMode()) {
        const sources = ABC_SOURCE_CONFIG.filter(s => !currentAbcTopic || s.topic === currentAbcTopic);
        const sets = await Promise.all(sources.map(async source => {
          const rows = await readBank(source.url);
          return rows.map((q, i) => normalizeAbcQuestion(q, i, source));
        }));
        ALL_ABC_QUESTIONS = sets.flat();
      } else {
        // questions-blitz.json also contains individually tagged topic questions.
        const sources = OPEN_BANKS.filter(([, , topic]) => !currentThemeTopic || !topic || topic === currentThemeTopic);
        const sets = await Promise.all(sources.map(async ([file, prefix, topic]) => {
          const rows = await readBank("pitanja/" + file + ".json");
          return rows.map((q, idx) => ({
            id: q.id ?? prefix + "-" + idx,
            type: q.type || "blitz",
            difficulty: typeof q.difficulty === "number" ? q.difficulty : (["Gaming", "Sport", "Brendovi", "Showbiz"].includes(topic) ? 3 : 1),
            topic: !topic || ["FloraFauna","Film","Glazba"].includes(topic)
              ? String(q.topic || "").trim() || topic || "Ostalo" : topic,
            question: q.question || "",
            answers: Array.isArray(q.answers) ? q.answers : [],
            image: q.image || null,
            rarity: normalizeQuestionRarity(q.rarity)
          }));
        }));
        ALL_QUESTIONS = sets.flat();
      }
      resetQuestionQueue();
      return getQuestionPoolForCurrentMode().length > 0;
    } catch (error) {
      console.error("Greška pri učitavanju pitanja:", error);
      return false;
    }
  }

  function resetTimerForMode() {
    if (currentMode === "blitz60" || currentMode === "abc_blitz") timerDurationMs = 60000;
    /* STORY PRIVREMENO ISKLJUČEN
    else if (currentMode === "story90") timerDurationMs = 90000;
    */
    else timerDurationMs = 0; // relax + themed = bez vremena

    remainingMs = timerDurationMs;
    if (currentMode === "daily30") window.KvizDaily30?.resetStopwatch?.();
    updateTimerUI();
  }

  function isTimedMode() {
    return currentMode === "blitz60" || currentMode === "abc_blitz"; /* STORY PRIVREMENO ISKLJUČEN: || currentMode === "story90" */
  }

  function isFiniteQuestionMode() {
    return isTimedMode() || currentMode === "daily30";
  }

  function updateModeLabel() {
    const subtitleEl = document.getElementById("quiz-mode-label");
    const titleEl = document.getElementById("quiz-title");
    if (!subtitleEl || !titleEl) return;

    if (currentMode === "daily30") {
      titleEl.textContent = tr("quizDailyTitle");
      const dateKey = window.KvizDaily30?.getSelectedDate?.();
      subtitleEl.textContent = dateKey
        ? `${tr("quizDailySubtitle")} · ${window.KvizDaily30?.formatFullDate?.(dateKey) || dateKey}`
        : tr("quizDailySubtitle");
    } else if (currentMode === "blitz60") {
      titleEl.textContent = tr("quizBlitzTitle");
      subtitleEl.textContent = tr("quizBlitzSubtitle");
    } else if (currentMode === "abc_blitz") {
      titleEl.textContent = tr("quizAbcBlitzTitle");
      subtitleEl.textContent = tr("quizAbcBlitzSubtitle");
    } else if (currentMode === "abc_relax") {
      titleEl.textContent = tr("quizAbcRelaxTitle");
      subtitleEl.textContent = tr("quizAbcRelaxSubtitle");
    } else if (currentMode === "abc_themed") {
      titleEl.textContent = tr("quizAbcThemedTitle");
      subtitleEl.textContent = currentAbcTopic ? (tr("themePrefix") + " " + prettyThemeName(currentAbcTopic)) : tr("chooseTheme");
    /* STORY PRIVREMENO ISKLJUČEN
    } else if (currentMode === "story90") {
      titleEl.textContent = tr("quizStoryTitle");
      subtitleEl.textContent = tr("quizStorySubtitle");
    */
    } else if (currentMode === "themed") {
      titleEl.textContent = tr("quizThemedTitle");
      subtitleEl.textContent = currentThemeTopic ? (tr("themePrefix") + " " + prettyThemeName(currentThemeTopic)) : tr("chooseTheme");
    } else {
      titleEl.textContent = tr("quizRelaxTitle");
      subtitleEl.textContent = tr("quizRelaxSubtitle");
    }
    updateDailyQuestionProgress();
  }

  function updateDailyQuestionProgress(forceComplete = false) {
    const progressEl = document.getElementById("daily30-question-progress");
    if (!progressEl) return;
    const quizIsRunning = document.getElementById("btn-start")?.dataset.quizState === "running";
    const shouldShow = currentMode === "daily30" && (forceComplete || (Boolean(currentQuestion) && quizIsRunning));
    progressEl.hidden = !shouldShow;
    if (!shouldShow) return;
    const current = forceComplete ? 30 : Math.min(30, Math.max(1, scoreTotal + 1));
    progressEl.textContent = tr("dailyQuestionProgress").replace("{current}", String(current));
  }
  /* ------------------ TEMATSKI UI ------------------ */

  function prettyThemeName(topicKey) {
    const maps = {
      hr: {
        "HarryPotter": "Harry Potter", "LOTR": "L.O.T.R.", "PiratiSKariba": "Pirati s Kariba", "VolimHrvatsku": "Volim Hrvatsku", "VolimBiH": "Volim BiH", "VolimSrbiju": "Volim Srbiju", "AntickaGrcka": "Antička Grčka", "AntickiEgipat": "Antički Egipat", "AntickiRim": "Antički Rim", "AmerickiPredsjednici": "Američki predsjednici", "Zemljopis": "Zemljopis", "Nogomet": "Nogomet", "FloraFauna": "FloraFauna", "Film": "Film", "Znanost": "Znanost", "Glazba": "Glazba", "Knjizevnost": "Književnost", "Umjetnost": "Umjetnost", "Povijest": "Povijest", "Gaming": "Svijet Gaminga", "Moreplovci": "Moreplovci", "Sport": "Sport", "Brendovi": "Brendovi", "Showbiz": "Showbiz"
      },
      en: {
        "HarryPotter": "Harry Potter", "LOTR": "L.O.T.R.", "PiratiSKariba": "Pirates of the Caribbean", "VolimHrvatsku": "I Love Croatia", "VolimBiH": "I Love BiH", "VolimSrbiju": "I Love Serbia", "AntickaGrcka": "Ancient Greece", "AntickiEgipat": "Ancient Egypt", "AntickiRim": "Ancient Rome", "AmerickiPredsjednici": "U.S. Presidents", "Zemljopis": "Geography", "Nogomet": "Football", "FloraFauna": "Flora & Fauna", "Film": "Film", "Znanost": "Science", "Glazba": "Music", "Knjizevnost": "Literature", "Umjetnost": "Art", "Povijest": "History", "Gaming": "World of Gaming", "Moreplovci": "Seafarers", "Sport": "Sport", "Brendovi": "Brands", "Showbiz": "Showbiz"
      }
    };
    return (maps[currentLang] && maps[currentLang][topicKey]) || maps.hr[topicKey] || topicKey;
  }

  function syncAnswerModeUI() {
    document.body.classList.toggle("abc-mode", isAbcMode());
    const options = document.getElementById("abc-answer-options");
    if (!options) return;
    if (!isAbcMode() || !currentQuestion?.abcOptions) options.innerHTML = "";
  }

  /* ------------------ ATOMSKI DŽOKERI ------------------ */

  function atomicJokerText(key) {
    const copy = {
      hr: {
        open: "Otvori atomske džokere",
        close: "Zatvori atomske džokere",
        letterTitle: "Džoker zovi",
        letterReady: "Slovni trag · spremno",
        anagramTitle: "Premetaljkom do odgovora",
        anagramReady: "Izmiješana slova odgovora · spremno",
        revealTitle: "Nema na čemu",
        revealReady: "Otkriva gotovo cijeli odgovor · spremno",
        cooldown: "Ponovno za {time}",
        letterHint: "Slovni trag",
        anagramHint: "Premetaljka",
        revealHint: "Nema na čemu",
        noAnswer: "Za ovo pitanje nema dostupnog traga.",
        singleCharacter: "Atomski džokeri nisu dostupni za odgovor od samo jednog znaka.",
        unavailable: "Džoker je još na hlađenju: {time}."
      },
      en: {
        open: "Open atomic jokers",
        close: "Close atomic jokers",
        letterTitle: "Call a Joker",
        letterReady: "Letter hint · ready",
        anagramTitle: "Answer by Anagram",
        anagramReady: "Shuffled answer letters · ready",
        revealTitle: "You're Welcome",
        revealReady: "Reveals almost the whole answer · ready",
        cooldown: "Ready again in {time}",
        letterHint: "Letter hint",
        anagramHint: "Anagram",
        revealHint: "You're Welcome",
        noAnswer: "No hint is available for this question.",
        singleCharacter: "Atomic jokers are unavailable for a one-character answer.",
        unavailable: "The joker is cooling down: {time}."
      }
    };
    return copy[currentLang]?.[key] || copy.hr[key] || key;
  }

  function formatAtomicJokerText(key, values = {}) {
    let value = atomicJokerText(key);
    Object.entries(values).forEach(([name, replacement]) => {
      value = value.replaceAll(`{${name}}`, String(replacement));
    });
    return value;
  }

  function createEmptyAtomicJokerState() {
    return {
      cooldownUntil: { letter: 0, anagram: 0, reveal: 0 },
      uses: { letter: 0, anagram: 0, reveal: 0 }
    };
  }

  function loadAtomicJokerState() {
    const empty = createEmptyAtomicJokerState();
    try {
      const raw = JSON.parse(localStorage.getItem(atomicJokerStorageKey) || "null");
      if (!raw || typeof raw !== "object") return empty;
      return {
        cooldownUntil: {
          letter: Math.max(0, Number(raw.cooldownUntil?.letter) || 0),
          anagram: Math.max(0, Number(raw.cooldownUntil?.anagram) || 0),
          reveal: Math.max(0, Number(raw.cooldownUntil?.reveal) || 0)
        },
        uses: {
          letter: Math.max(0, Number(raw.uses?.letter) || 0),
          anagram: Math.max(0, Number(raw.uses?.anagram) || 0),
          reveal: Math.max(0, Number(raw.uses?.reveal) || 0)
        }
      };
    } catch (_) {
      return empty;
    }
  }

  function saveAtomicJokerState(state) {
    try {
      localStorage.setItem(atomicJokerStorageKey, JSON.stringify(normalizeAtomicJokerState(state)));
      markAccountProgressDirty();
    } catch (error) {
      console.warn("Atomski džokeri nisu spremljeni:", error);
    }
    scheduleAccountProgressSync();
  }

  function getAtomicQuestionKey(question) {
    if (!question) return "";
    return `${String(question.id ?? "")}|${String(question.question ?? "")}`;
  }

  function isAtomicAnswerCharacter(character) {
    return /[\p{L}\p{N}]/u.test(character);
  }

  function transformAtomicAnswerTokens(answer, transformer) {
    const characters = Array.from(String(answer ?? ""));
    let result = "";
    let token = "";

    const flushToken = () => {
      if (!token) return;
      result += transformer(token);
      token = "";
    };

    characters.forEach(character => {
      if (isAtomicAnswerCharacter(character)) {
        token += character;
      } else {
        flushToken();
        result += character;
      }
    });
    flushToken();
    return result;
  }

  function getAtomicAnswerCharacterCount(answer) {
    return Array.from(String(answer ?? "")).filter(isAtomicAnswerCharacter).length;
  }

  function isAtomicToolkitAnswerUsable(answer) {
    return getAtomicAnswerCharacterCount(answer) > 1;
  }

  function makeAtomicLetterHint(answer) {
    return transformAtomicAnswerTokens(answer, token => {
      const characters = Array.from(token);
      if (characters.length <= 2) return token;
      return characters.map((character, index) => (
        index === 0 || index === characters.length - 1 ? character : "_"
      )).join("");
    });
  }

  function shuffleAtomicToken(token) {
    const characters = Array.from(token);
    if (characters.length < 2) return token;

    const original = characters.join("");
    let shuffled = characters.slice();
    for (let attempt = 0; attempt < 8; attempt++) {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      if (shuffled.join("") !== original) break;
    }
    return shuffled.join("");
  }

  function makeAtomicAnagramHint(answer) {
    return transformAtomicAnswerTokens(answer, shuffleAtomicToken);
  }

  function makeAtomicRevealHint(answer) {
    return transformAtomicAnswerTokens(answer, token => {
      const characters = Array.from(token);
      const length = characters.length;
      if (length <= 1) return token;

      const isNumber = /^\p{N}+$/u.test(token);
      let hiddenCount;
      if (isNumber) {
        hiddenCount = length >= 5 ? 2 : 1;
      } else {
        hiddenCount = length >= 4 ? 2 : 1;
      }

      const visibleCount = Math.max(1, length - hiddenCount);
      return characters.map((character, index) => index < visibleCount ? character : "_").join("");
    });
  }

  function formatAtomicCooldown(milliseconds) {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) return `${hours} h ${String(minutes).padStart(2, "0")} min`;
    if (minutes > 0) return `${minutes} min ${String(seconds).padStart(2, "0")} s`;
    return `${seconds} s`;
  }

  function getAtomicJokerRemaining(type, state = loadAtomicJokerState()) {
    return Math.max(0, Number(state.cooldownUntil?.[type]) - Date.now());
  }

  function setAtomicJokerOpen(open) {
    const toolkit = document.getElementById("atomic-joker-toolkit");
    const main = document.getElementById("atomic-joker-main");
    if (!toolkit || !main) return;
    toolkit.classList.toggle("open", Boolean(open));
    main.setAttribute("aria-expanded", String(Boolean(open)));
    main.setAttribute("aria-label", atomicJokerText(open ? "close" : "open"));
  }

  function clearActiveAtomicJokerHint() {
    activeAtomicJokerType = null;
    activeAtomicQuestionKey = null;
    const hint = document.getElementById("atomic-joker-hint");
    const hintTitle = document.getElementById("atomic-joker-hint-title");
    const hintValue = document.getElementById("atomic-joker-hint-value");
    if (hint) {
      hint.hidden = true;
      hint.classList.remove("atomic-joker-hint--anagram", "atomic-joker-hint--reveal");
    }
    if (hintTitle) hintTitle.textContent = "";
    if (hintValue) hintValue.textContent = "";
  }

  function hideAtomicJokerToolkit() {
    clearActiveAtomicJokerHint();
    setAtomicJokerOpen(false);
    const toolkit = document.getElementById("atomic-joker-toolkit");
    if (toolkit) toolkit.hidden = true;
    document.querySelector(".site-header .header-side--left")?.classList.remove("atomic-joker-docked");
  }

  function showAtomicJokerToolkitForCurrentQuestion() {
    const toolkit = document.getElementById("atomic-joker-toolkit");
    const firstAnswer = Array.isArray(currentQuestion?.answers) ? currentQuestion.answers[0] : "";
    if (!toolkit || !currentQuestion || quizFinished || isAbcMode() || !isAtomicToolkitAnswerUsable(firstAnswer)) {
      hideAtomicJokerToolkit();
      return;
    }
    const flagSlot = document.getElementById("language-cycle-btn")?.parentElement;
    if (flagSlot) {
      if (toolkit.parentElement !== flagSlot) flagSlot.appendChild(toolkit);
      flagSlot.classList.add("atomic-joker-docked");
    }
    toolkit.hidden = false;
    updateAtomicJokerToolkitUI();
  }

  function updateAtomicJokerToolkitUI() {
    const toolkit = document.getElementById("atomic-joker-toolkit");
    const main = document.getElementById("atomic-joker-main");
    const letterButton = document.getElementById("atomic-joker-letter");
    const anagramButton = document.getElementById("atomic-joker-anagram");
    const revealButton = document.getElementById("atomic-joker-reveal");
    const letterTitle = document.getElementById("atomic-joker-letter-title");
    const anagramTitle = document.getElementById("atomic-joker-anagram-title");
    const revealTitle = document.getElementById("atomic-joker-reveal-title");
    const letterStatus = document.getElementById("atomic-joker-letter-status");
    const anagramStatus = document.getElementById("atomic-joker-anagram-status");
    const revealStatus = document.getElementById("atomic-joker-reveal-status");
    if (!toolkit || !main || !letterButton || !anagramButton || !revealButton) return;

    main.setAttribute("aria-label", atomicJokerText(toolkit.classList.contains("open") ? "close" : "open"));
    if (letterTitle) letterTitle.textContent = atomicJokerText("letterTitle");
    if (anagramTitle) anagramTitle.textContent = atomicJokerText("anagramTitle");
    if (revealTitle) revealTitle.textContent = atomicJokerText("revealTitle");

    const state = loadAtomicJokerState();
    const letterRemaining = getAtomicJokerRemaining("letter", state);
    const anagramRemaining = getAtomicJokerRemaining("anagram", state);
    const revealRemaining = getAtomicJokerRemaining("reveal", state);
    letterButton.disabled = letterRemaining > 0;
    anagramButton.disabled = anagramRemaining > 0;
    revealButton.disabled = revealRemaining > 0;
    if (letterStatus) {
      letterStatus.textContent = letterRemaining > 0
        ? formatAtomicJokerText("cooldown", { time: formatAtomicCooldown(letterRemaining) })
        : atomicJokerText("letterReady");
    }
    if (anagramStatus) {
      anagramStatus.textContent = anagramRemaining > 0
        ? formatAtomicJokerText("cooldown", { time: formatAtomicCooldown(anagramRemaining) })
        : atomicJokerText("anagramReady");
    }
    if (revealStatus) {
      revealStatus.textContent = revealRemaining > 0
        ? formatAtomicJokerText("cooldown", { time: formatAtomicCooldown(revealRemaining) })
        : atomicJokerText("revealReady");
    }

    if (activeAtomicQuestionKey && activeAtomicQuestionKey !== getAtomicQuestionKey(currentQuestion)) {
      clearActiveAtomicJokerHint();
    } else if (activeAtomicJokerType) {
      const hintTitle = document.getElementById("atomic-joker-hint-title");
      if (hintTitle) {
        const hintKey = activeAtomicJokerType === "letter"
          ? "letterHint"
          : activeAtomicJokerType === "anagram"
            ? "anagramHint"
            : "revealHint";
        hintTitle.textContent = atomicJokerText(hintKey);
      }
    }
  }

  function activateAtomicJoker(type) {
    if (!currentQuestion || quizFinished) return;
    const firstAnswer = Array.isArray(currentQuestion.answers) ? currentQuestion.answers[0] : "";
    if (!String(firstAnswer ?? "").trim()) {
      showKvizToast(atomicJokerText("noAnswer"));
      return;
    }
    if (!isAtomicToolkitAnswerUsable(firstAnswer)) {
      showKvizToast(atomicJokerText("singleCharacter"));
      hideAtomicJokerToolkit();
      return;
    }

    const state = loadAtomicJokerState();
    const remaining = getAtomicJokerRemaining(type, state);
    if (remaining > 0) {
      showKvizToast(formatAtomicJokerText("unavailable", { time: formatAtomicCooldown(remaining) }));
      updateAtomicJokerToolkitUI();
      return;
    }

    const hintValue = type === "letter"
      ? makeAtomicLetterHint(firstAnswer)
      : type === "anagram"
        ? makeAtomicAnagramHint(firstAnswer)
        : makeAtomicRevealHint(firstAnswer);
    if (!hintValue) {
      showKvizToast(atomicJokerText("noAnswer"));
      return;
    }

    const now = Date.now();
    state.cooldownUntil[type] = now + ATOMIC_JOKER_COOLDOWN_MS;
    state.uses[type] = Math.max(0, Number(state.uses[type]) || 0) + 1;
    saveAtomicJokerState(state);

    activeAtomicJokerType = type;
    activeAtomicQuestionKey = getAtomicQuestionKey(currentQuestion);
    const hint = document.getElementById("atomic-joker-hint");
    const hintTitle = document.getElementById("atomic-joker-hint-title");
    const hintText = document.getElementById("atomic-joker-hint-value");
    if (hint) {
      hint.hidden = false;
      hint.classList.toggle("atomic-joker-hint--anagram", type === "anagram");
      hint.classList.toggle("atomic-joker-hint--reveal", type === "reveal");
    }
    if (hintTitle) {
      const hintKey = type === "letter" ? "letterHint" : type === "anagram" ? "anagramHint" : "revealHint";
      hintTitle.textContent = atomicJokerText(hintKey);
    }
    if (hintText) hintText.textContent = hintValue;

    setAtomicJokerOpen(false);
    updateAtomicJokerToolkitUI();
    renderAchievementsUI();
  }

  function initAtomicJokerToolkit() {
    const toolkit = document.getElementById("atomic-joker-toolkit");
    const main = document.getElementById("atomic-joker-main");
    const letterButton = document.getElementById("atomic-joker-letter");
    const anagramButton = document.getElementById("atomic-joker-anagram");
    const revealButton = document.getElementById("atomic-joker-reveal");
    if (!toolkit || !main || !letterButton || !anagramButton || !revealButton || toolkit.dataset.ready === "true") return;
    toolkit.dataset.ready = "true";

    [main, letterButton, anagramButton, revealButton].forEach(button => {
      button.addEventListener("pointerdown", event => {
        if (document.body.classList.contains("quiz-playing")) event.preventDefault();
      });
    });

    main.addEventListener("click", () => setAtomicJokerOpen(!toolkit.classList.contains("open")));
    letterButton.addEventListener("click", () => activateAtomicJoker("letter"));
    anagramButton.addEventListener("click", () => activateAtomicJoker("anagram"));
    revealButton.addEventListener("click", () => activateAtomicJoker("reveal"));

    // Kad je izbornik otvoren, svaki dodir izvan atoma i njegove tri opcije zatvara ga.
    document.addEventListener("pointerdown", event => {
      if (!toolkit.classList.contains("open")) return;
      const target = event.target;
      const clickedAtomicControl =
        main.contains(target) ||
        letterButton.contains(target) ||
        anagramButton.contains(target) ||
        revealButton.contains(target);
      if (!clickedAtomicControl) setAtomicJokerOpen(false);
    });

    if (atomicJokerRefreshIntervalId) window.clearInterval(atomicJokerRefreshIntervalId);
    atomicJokerRefreshIntervalId = window.setInterval(updateAtomicJokerToolkitUI, 1000);
    hideAtomicJokerToolkit();
    updateAtomicJokerToolkitUI();
  }

  /* ------------------ BUTTONS ------------------ */

  function initButtons() {
    const btnStart = document.getElementById("btn-start");
    const btnSubmit = document.getElementById("btn-submit-answer");
    const btnSkip = document.getElementById("btn-skip");
    const btnReset = document.getElementById("btn-reset");
    const answerInput = document.getElementById("answer-input");

    if (btnStart) {
      btnStart.addEventListener("click", async () => {
        if (currentMode === "daily30") {
          btnStart.disabled = true;
          const ready = await window.KvizDaily30?.prepareSelectedRound?.();
          btnStart.disabled = false;
          if (!ready) {
            showKvizToast(currentLang === "en" ? "Daily 30 could not be loaded." : "Dnevnih 30 nije moguće učitati.");
            return;
          }
        }
        launchRound();
      });
    }

    if (btnSubmit && answerInput) {
      [btnSubmit, btnSkip].forEach((btn) => {
        if (!btn) return;
        btn.addEventListener("pointerdown", (e) => {
          if (document.body.classList.contains("quiz-playing")) e.preventDefault();
        });
      });

      btnSubmit.addEventListener("click", () => handleSubmitAnswer());

      answerInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleSubmitAnswer();
          return;
        }

        if (!typingPauseUsedForCurrentQuestion && isTimedMode() && !quizFinished) {
          typingPauseUsedForCurrentQuestion = true;
          pauseTimerForTyping();
        }
      });

      /* Fokus tijekom igre osvjezava raspolozivu visinu. */
      answerInput.addEventListener("focus", () => {
        document.body.classList.add("keyboard-active");
        if (currentQuestion && !quizFinished &&
            document.getElementById("btn-start")?.dataset.quizState === "running") activateQuizPlayingLayout();
        updateKeyboardSafeSpace();
      });

      answerInput.addEventListener("blur", () => {
        if (!document.body.classList.contains("quiz-playing")) {
          document.body.classList.remove("keyboard-active");
          document.documentElement.style.setProperty("--keyboard-safe-space", "0px");
        }
      });
    }

    if (btnSkip) {
      btnSkip.addEventListener("click", () => {
        if (isFiniteQuestionMode() && quizFinished) return;
        if (!currentQuestion) return;

        const skippedQuestion = currentQuestion;
        clearActiveAtomicJokerHint();
        setAtomicJokerOpen(false);
        scoreTotal++;
        scoreWrong++;
        updateScoreUI();
        recordLocalAnswer(skippedQuestion, "", { ok:false, exact:false, matched:null, reason:"skipped" }, true);
        markQuizTrackingInteraction();
        void updateQuizTracking();
        void saveQuizAnswer(skippedQuestion, "", { ok:false, exact:false, matched:null, reason:"skipped" }, true);

        logAnswerHistory("", { ok:false, exact:false }, true);
        if (currentMode === "daily30" && scoreTotal >= 30) {
          currentQuestion = null;
          setQuizInteractionEnabled(false);
          window.setTimeout(finishDaily30Round, 180);
          return;
        }
        loadNextQuestion();
        focusAnswerInputSoon();
      });
    }

    if (btnReset) {
      btnReset.addEventListener("click", () => resetQuiz());
    }
  }

  function setQuizInteractionEnabled(enabled) {
    const answerInput = document.getElementById("answer-input");
    const btnSubmit = document.getElementById("btn-submit-answer");
    const btnSkip = document.getElementById("btn-skip");
    if (answerInput) answerInput.disabled = !enabled;
    if (btnSubmit) btnSubmit.disabled = !enabled;
    if (btnSkip) btnSkip.disabled = !enabled;
    document.querySelectorAll(".abc-answer-button").forEach(button => {
      button.disabled = !enabled;
    });
  }

  /* ------------------ ROUND MANAGEMENT ------------------ */

  function launchRound(opening = null) {
    startNewRound(isTimedMode(), opening);
    if (isMobileQuizLayout()) activateQuizPlayingLayout();
    if (isAbcMode()) centerQuizCardForAbc();
    else focusAnswerInputSoon();
    showNextQuizzes();
  }

  function showNextQuizzes() {
    document.body.classList.add("kt-with-next");
    window.KvizNext?.show({pool: ALL_ABC_QUESTIONS, history: currentGameHistory});
  }

  function startNewRound(startTimerAlso, opening = null) {
    hideAtomicJokerToolkit();
    finalizeLocalGame(false);
    const tracking = startQuizTracking();
    if (opening && supabaseClient) {
      // A quick first answer still belongs to this play on a slow connection.
      pendingOpening = tracking;
      tracking.then(() => {
        if (pendingOpening !== tracking) return;
        pendingOpening = null;
        void updateQuizTracking();
      });
    }
    setStartButtonState(true);
    const questionTextEl = document.getElementById("question-text");
    if (questionTextEl) delete questionTextEl.dataset.messageKey;

    usedQuestionIds.clear();
    resetQuestionQueue();

    scoreCorrect = 0;
    scoreWrong = 0;
    scoreTotal = 0;
    quizFinished = false;

    lastDifficulty = null;
    sameDifficultyStreak = 0;

    recentTopics = [];

    updateScoreUI();
    clearHistoryList();
    beginLocalGame();
    stopTimer();
    resetTimerForMode();
    typingPauseUsedForCurrentQuestion = false;
    setQuizInteractionEnabled(true);

    if (opening) {
      // The normal shuffled queue is drawn from the end. Move just this one
      // question to the top and keep the normal picker and history for all draws.
      ensureQueueReady();
      questionQueue = questionQueue.filter(q => q.id !== opening.id && q.question !== opening.question);
      questionQueue.push(opening);
    }
    loadNextQuestion();

    if (currentMode === "daily30") window.KvizDaily30?.startStopwatch?.();
    else if (startTimerAlso && isTimedMode()) {
      updateTimerUI();
      startTimer();
    }
    else stopTimer();
  }

  function endRound() {
    quizFinished = true;
    finalizeLocalGame(true);
    void finishQuizTracking(true);
    currentQuestion = null;
    hideAtomicJokerToolkit();
    clearQuestionRarityUI();
    setQuizInteractionEnabled(false);
    setStartButtonState(false);
    closeMobileQuizFocus();
    document.body.classList.add("quiz-results-visible");
    showNextQuizzes();
    if (isMobileQuizLayout()) requestAnimationFrame(() => {
      if (quizFinished) document.querySelector(".sidebar-card")?.scrollIntoView({block:"start", behavior:"instant"});
    });
  }

  function finishDaily30Round() {
    if (currentMode !== "daily30" || quizFinished) return;
    const savedResult = window.KvizDaily30?.complete?.(scoreCorrect, scoreTotal);
    endRound();
    const questionTextEl = document.getElementById("question-text");
    if (questionTextEl) {
      const duration = window.KvizDaily30?.formatDuration?.(savedResult?.durationSeconds || 0) || "—";
      questionTextEl.textContent = currentLang === "en"
        ? `Daily 30 completed: ${scoreCorrect}/30 in ${duration}.`
        : `Dnevnih 30 završeno: ${scoreCorrect}/30 za ${duration}.`;
    }
    const typeLabelEl = document.getElementById("question-type-label");
    if (typeLabelEl) typeLabelEl.textContent = tr("typeDaily");
    updateDailyQuestionProgress(true);
    window.KvizLeaderboards?.refreshAll?.();
  }

  /* ------------------ STRONGER RANDOM (SHUFFLED QUEUE) ------------------ */

  let recentAbcCorrectKeys = [];

  function resetQuestionQueue() {
    questionQueue = [];
    recentAbcCorrectKeys = [];
    queueMode = null;
    queueTheme = null;
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function ensureQueueReady() {
    if (currentMode === "daily30") {
      const dailyDate = window.KvizDaily30?.getActiveDate?.() || null;
      if (queueMode !== currentMode || queueTheme !== dailyDate || questionQueue.length === 0) {
        questionQueue = (window.KvizDaily30?.getActiveQuestions?.() || []).slice().reverse();
        queueMode = currentMode;
        queueTheme = dailyDate;
        usedQuestionIds.clear();
        lastDifficulty = null;
        sameDifficultyStreak = 0;
        recentTopics = [];
      }
      return;
    }

    // za themed: promjena teme mora rebuildati queue
    const themeKey = currentMode === "themed"
      ? currentThemeTopic
      : currentMode === "abc_themed"
        ? currentAbcTopic
        : null;

    const newContext = queueMode !== currentMode || queueTheme !== themeKey;
    if (newContext || questionQueue.length === 0) {
      const pool = getQuestionPoolForCurrentMode();
      if (!pool.length) {
        questionQueue = [];
        queueMode = currentMode;
        queueTheme = themeKey;
        return;
      }

      questionQueue = shuffleArray(pool);

      if (questionQueue.length >= 12 && Math.random() < 0.35) {
        const cut = Math.floor(questionQueue.length * (0.25 + Math.random() * 0.5));
        questionQueue = questionQueue.slice(cut).concat(questionQueue.slice(0, cut));
      }

      queueMode = currentMode;
      queueTheme = themeKey;

      usedQuestionIds.clear();
      lastDifficulty = null;
      sameDifficultyStreak = 0;
      // I pri obnovi praznog reda izbjegavamo zadnje teme iste runde.
      if (newContext) recentTopics = [];
    }
  }

  // Normalizacija služi samo odabiru teme; prikaz, ID i statistika ostaju izvorni.
  function getTopicSafe(q) {
    const topic = String(q?.topic || "").trim() || "Ostalo";
    return topic.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\s_-]+/g, "");
  }

  // Biramo prvo pitanje iz nasumičnog reda koje ne ponavlja zadnjih 5 tema.
  // Ako takvog nema, popuštamo od najstarije teme prema najnovijoj.
  function pickFromQueueRespectTopicCooldown() {
    if (questionQueue.length === 0) return null;

    // Dnevnih 30 mora zadržati isti redoslijed za svakoga.
    if (currentMode === "daily30") return questionQueue.pop();

    const abc = isAbcMode();
    const thematic = currentMode === "themed" || currentMode === "abc_themed";
    const blockedKey = abc && recentAbcCorrectKeys.length >= 2 &&
      recentAbcCorrectKeys[recentAbcCorrectKeys.length - 1] === recentAbcCorrectKeys[recentAbcCorrectKeys.length - 2]
        ? recentAbcCorrectKeys[recentAbcCorrectKeys.length - 1]
        : null;

    // U ABC-u zadržavamo postojeći prioritet izbjegavanja trećeg istog
    // slova zaredom. Tek među odgovarajućim pitanjima biramo temu.
    const keyAllowed = q => !blockedKey ||
      String(q?.correctAnswerKey || "").toUpperCase() !== blockedKey;
    const enforceKey = Boolean(blockedKey) && questionQueue.some(keyAllowed);
    let idx = -1;
    let bestRank = Infinity;

    for (let i = questionQueue.length - 1; i >= 0; i--) {
      const q = questionQueue[i];
      if (enforceKey && !keyAllowed(q)) continue;
      const rank = thematic ? -1 : recentTopics.lastIndexOf(getTopicSafe(q));
      if (rank < bestRank) {
        idx = i;
        bestRank = rank;
        if (rank === -1) break;
      }
    }

    const chosen = idx >= 0 ? questionQueue.splice(idx, 1)[0] : null;
    if (abc && chosen) {
      recentAbcCorrectKeys.push(String(chosen.correctAnswerKey || "").toUpperCase());
      if (recentAbcCorrectKeys.length > 2) recentAbcCorrectKeys.shift();
    }
    return chosen;
  }

  function loadNextQuestion() {
    if (isFiniteQuestionMode() && quizFinished) return;

    clearActiveAtomicJokerHint();
    setAtomicJokerOpen(false);
    ensureQueueReady();
    if (!questionQueue.length) return;

    const chosen = pickFromQueueRespectTopicCooldown();
    if (!chosen) return;

    currentQuestion = chosen;
    usedQuestionIds.add(chosen.id);
    markPlayed(chosen.id);
    markLocalQuestionDiscovered(chosen);

    if (typeof chosen.difficulty === "number") {
      if (lastDifficulty === chosen.difficulty) sameDifficultyStreak++;
      else { lastDifficulty = chosen.difficulty; sameDifficultyStreak = 1; }
    } else {
      lastDifficulty = null;
      sameDifficultyStreak = 0;
    }

    // topic cooldown history samo u non-themed
    if (currentMode !== "themed" && currentMode !== "abc_themed") {
      const chosenTopic = getTopicSafe(chosen);
      recentTopics.push(chosenTopic);
      if (recentTopics.length > TOPIC_COOLDOWN) recentTopics.shift();
    }

    typingPauseUsedForCurrentQuestion = false;
    timerPausedForTyping = false;
    typingPauseUntil = 0;

    updateQuestionUI(chosen);
    clearAnswerField();
    showAtomicJokerToolkitForCurrentQuestion();
    if (document.body.classList.contains("quiz-playing")) focusAnswerInputSoon();
  }

  function getQuestionPoolForCurrentMode() {
    if (currentMode === "daily30") return window.KvizDaily30?.getActiveQuestions?.() || [];

    // Osnovno: validna pitanja
    let base = (isAbcMode() ? ALL_ABC_QUESTIONS : ALL_QUESTIONS).filter(q => {
      if (!q || !q.question || !Array.isArray(q.answers) || q.answers.length === 0) return false;
      return true;
    });

    // Mod filter
    if (isAbcMode()) {
      if (currentMode === "abc_themed" && currentAbcTopic) {
        base = base.filter(q => q.abcThemeEligible && String(q.topic).trim() === String(currentAbcTopic).trim());
      }
    } else if (currentMode === "blitz60") base = base.filter(q => q.type === "blitz");
    /* STORY PRIVREMENO ISKLJUČEN
    else if (currentMode === "story90") base = base.filter(q => q.type === "story");
    */
    else base = base.filter(q => q.type === "blitz"); // relax + themed, bez story pitanja

    // ✅ Tematski filter: samo odabrani topic
    if (!isAbcMode() && currentMode === "themed" && currentThemeTopic) {
      base = base.filter(q => String(q.topic).trim() === String(currentThemeTopic).trim());
    }

    // ✅ spriječi ponavljanje između ulazaka (cooldown + recent block)
  const state = loadState();
  const now = Date.now();
  const recentSet = new Set(state.recent.slice(-RECENT_BLOCK));

  // 1) strogo: nije u cooldownu + nije u recent
  let filtered = base.filter(q => {
    const id = String(q.id);
    const last = state.playedAt[id];
    const inCooldown = (typeof last === "number") && (now - last) < COOLDOWN_MS;
    const isRecent = recentSet.has(id);
    return !inCooldown && !isRecent;
  });

  // 2) ako je premalo (npr. mala tema), popusti: samo izbjegni recent
  if (filtered.length < 10) {
    filtered = base.filter(q => !recentSet.has(String(q.id)));
  }

  // 3) ako je i dalje premalo, dopusti sve
  if (filtered.length < 10) filtered = base;

  return filtered;
  }

  /* ------------------ UI UPDATE – QUESTION ------------------ */

  function clearQuestionRarityUI() {
    const card = document.getElementById("quiz-card");
    const badge = document.getElementById("question-rarity-badge");
    if (card) {
      RARITY_ORDER.forEach(rarity => card.classList.remove(`rarity-${rarity}`));
    }
    if (badge) {
      badge.hidden = true;
      badge.textContent = "";
      RARITY_ORDER.forEach(rarity => badge.classList.remove(`rarity-${rarity}`));
    }
  }

  function applyQuestionRarityUI(question) {
    clearQuestionRarityUI();
    const rarity = normalizeQuestionRarity(question);
    if (!rarity) return;
    markRareQuestionSeen(question);
    const card = document.getElementById("quiz-card");
    const badge = document.getElementById("question-rarity-badge");
    if (card) card.classList.add(`rarity-${rarity}`);
    if (badge) {
      badge.hidden = false;
      badge.classList.add(`rarity-${rarity}`);
      badge.textContent = formatPlayerText("rareQuestion", {
        rarity: playerText(getRarityLabelKey(rarity))
      });
    }
  }

  function updateQuestionUI(q) {
    const questionTextEl = document.getElementById("question-text");
    const typeLabelEl = document.getElementById("question-type-label");
    const diffPillEl = document.getElementById("question-difficulty-pill");
    const imgEl = document.getElementById("question-image");
    const feedbackEl = document.getElementById("answer-feedback");

    applyQuestionRarityUI(q);
    if (questionTextEl) questionTextEl.textContent = q.question || tr("emptyQuestion");
    if (typeLabelEl) {
      typeLabelEl.textContent = currentMode === "daily30"
        ? tr("typeDaily")
        : isAbcMode()
          ? tr("typeAbc")
          : tr("typeBlitz"); /* STORY PRIVREMENO ISKLJUČEN */
    }
    updateDailyQuestionProgress();

    /* TEŽINA PRIVREMENO ISKLJUČENA - ne prikazuj 1/5, 2/5, 3/5... */
    if (diffPillEl) diffPillEl.textContent = "";

    if (imgEl) {
      if (q.image) {
        imgEl.src = q.image;
        imgEl.alt = tr("visualAlt");
        imgEl.style.display = "block";
      } else {
        imgEl.src = "";
        imgEl.alt = "";
        imgEl.style.display = "none";
      }
    }

    if (feedbackEl) {
      feedbackEl.textContent = "";
      feedbackEl.classList.remove("correct", "incorrect");
    }
    renderAbcAnswerOptions(q);
    if (isMobileQuizLayout() && document.body.classList.contains("quiz-playing")) {
      const card = document.getElementById("quiz-card");
      const grid = document.querySelector(".quiz-main-grid");
      if (grid) grid.scrollTop = 0;
      if (card) card.scrollTop = 0;
      const questionContainer = card?.querySelector(".question-container");
      if (questionContainer) questionContainer.scrollTop = 0;
    }
  }

  function renderAbcAnswerOptions(question) {
    const container = document.getElementById("abc-answer-options");
    if (!container) return;
    container.innerHTML = "";
    if (!isAbcMode() || !question?.abcOptions) return;

    ["A", "B", "C"].forEach(key => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "abc-answer-button";
      button.dataset.answerKey = key;

      const letter = document.createElement("span");
      letter.className = "abc-answer-letter";
      letter.textContent = key;

      const answer = document.createElement("span");
      answer.textContent = question.abcOptions[key];

      button.appendChild(letter);
      button.appendChild(answer);
      button.addEventListener("click", () => handleAbcAnswer(button, key));
      container.appendChild(button);
    });
  }

  function clearAnswerField() {
    const input = document.getElementById("answer-input");
    if (!input) return;
    input.value = "";

    /* Ako je kviz pokrenut, input ostaje stalno aktivan da tipkovnica ne nestaje. */
    if (!isAbcMode() && document.body.classList.contains("quiz-playing")) {
      input.focus({ preventScroll: true });
    }
  }

  /* ------------------ TIMER ------------------ */

  function startTimer() {
    if (!isTimedMode()) return;

    stopTimer();
    timerRunning = true;
    timerPausedForTyping = false;
    typingPauseUntil = 0;
    quizFinished = false;

    let lastTime = performance.now();

    timerIntervalId = requestAnimationFrame(function tick(now) {
      if (!timerRunning) return;

      if (timerPausedForTyping) {
        if (now >= typingPauseUntil) timerPausedForTyping = false;
        else { updateTimerUI(); timerIntervalId = requestAnimationFrame(tick); return; }
      }

      const delta = now - lastTime;
      lastTime = now;

      remainingMs -= delta;
      if (remainingMs <= 0) {
        remainingMs = 0;
        updateTimerUI();
        timerRunning = false;
        endRound();
        return;
      }

      updateTimerUI();
      timerIntervalId = requestAnimationFrame(tick);
    });
  }

  function stopTimer() {
    timerRunning = false;
    if (timerIntervalId) { cancelAnimationFrame(timerIntervalId); timerIntervalId = null; }
    window.KvizDaily30?.stopStopwatch?.();
  }

  function pauseTimerForTyping() {
    if (!isTimedMode() || !timerRunning) return;
    timerPausedForTyping = true;
    typingPauseUntil = performance.now() + 2000;
  }

  function forceResumeTimerFromTyping() {
    if (!isTimedMode()) return;
    if (timerPausedForTyping) { timerPausedForTyping = false; typingPauseUntil = 0; }
  }

  function updateTimerUI() {
    const valEl = document.getElementById("timer-value");
    const pill = document.getElementById("timer-pill");
    if (!valEl || !pill) return;

    if (currentMode === "daily30") {
      window.KvizDaily30?.renderStopwatch?.();
      return;
    }

    if (!isTimedMode()) {
      pill.style.opacity = 0.35;
      valEl.textContent = "∞";
      return;
    }

    pill.style.opacity = 1;
    valEl.textContent = (remainingMs / 1000).toFixed(1);
  }

  /* ------------------ ANSWERS ------------------ */
  // ✅ Ovo je "ovako kako smo dogovorili":
  // - di caprio == DiCaprio (razmaci se ignoriraju u jednom od checkova)
  // - kod odgovora od dvije ili više riječi traži se cijeli odgovor
  // - prihvaća male tipfelere (Onsk ~ Omsk) po Levenshteinu
  // - ako NIJE 100% isto -> u povijesti piše "Prihvaćeno (≈)" i odmah ispod "100% točno: <answers[0]>"

  function normalizeWords(s) {
    return (s || "")
      .toString()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")     // dijakritika
      .replace(/[^a-z0-9\s]/g, " ")        // interpunkcija -> razmak
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalizeCollapsed(s) {
    // kao normalizeWords, ali bez razmaka (Di Caprio == DiCaprio)
    return normalizeWords(s).replace(/\s+/g, "");
  }

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function levenshtein(a, b) {
    const s = a || "";
    const t = b || "";
    const n = s.length;
    const m = t.length;
    if (n === 0) return m;
    if (m === 0) return n;

    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = 0; i <= n; i++) dp[i][0] = i;
    for (let j = 0; j <= m; j++) dp[0][j] = j;

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const cost = s[i - 1] === t[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }
    return dp[n][m];
  }

  function allowedTyposByLength(len) {
    if (len <= 4) return 0;
    if (len <= 7) return 1;
    if (len <= 11) return 2;
    return 3;
  }

  function containsWholeWordOrPhrase(haystackRaw, needleRaw) {
    const hay = normalizeWords(haystackRaw);
    const needle = normalizeWords(needleRaw);
    if (!hay || !needle) return false;

    const re = new RegExp(`(^|\\s)${escapeRegex(needle)}(\\s|$)`, "i");
    return re.test(hay);
  }

  function lastToken(s) {
    const w = normalizeWords(s);
    if (!w) return "";
    const parts = w.split(" ").filter(Boolean);
    return parts[parts.length - 1] || "";
  }

  function isPureNumericAnswer(value) {
    return /^\s*[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)\s*$/.test(String(value || ""));
  }

  function normalizeNumericValue(value) {
    return String(value || "").trim().replace(",", ".");
  }

  function extractedNumericTokens(value) {
    return String(value || "").match(/[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)/g) || [];
  }

  function containsAcceptedWithLimits(userRaw, savedRaw) {
    if (!containsWholeWordOrPhrase(userRaw, savedRaw)) return false;

    if (isPureNumericAnswer(savedRaw)) {
      const tokens = extractedNumericTokens(userRaw);
      return tokens.length === 1 && Number(normalizeNumericValue(tokens[0])) === Number(normalizeNumericValue(savedRaw));
    }

    // Za tekstualne odgovore dopuštamo najviše jednu dodatnu riječ.
    // Tako 3 upisane riječi uz puni odgovor od 2 riječi prolaze,
    // ali 4 upisane riječi uz samo 2 prepoznate ne prolaze.
    const userTokens = normalizeWords(userRaw).split(" ").filter(Boolean);
    const savedTokens = normalizeWords(savedRaw).split(" ").filter(Boolean);
    return userTokens.length - savedTokens.length <= 1;
  }

  // Fleksibilno prepoznavanje višerječnih odgovora:
  // - 1 upisana riječ: dovoljna je 1 riječ koja postoji u jednoj prihvaćenoj varijanti odgovora
  // - 2 upisane riječi: dovoljna je 1 pogođena riječ
  // - 3 upisane riječi: trebaju biti pogođene barem 2
  // - 4 upisane riječi: trebaju biti pogođene barem 3, itd.
  // Drugim riječima, dopuštena je najviše jedna suvišna/neprepoznata riječ.
  // Ako pitanje ima brojčani odgovor, ova se logika NE koristi.
  function findFlexibleWordMatch(userRaw, answers) {
    const safeAnswers = Array.isArray(answers) ? answers.filter(Boolean) : [];
    if (!safeAnswers.length) return null;

    // Brojčane odgovore ostavi isključivo postojećoj strogoj logici.
    if (safeAnswers.some(isPureNumericAnswer)) return null;

    const userTokens = normalizeWords(userRaw).split(" ").filter(Boolean);
    if (!userTokens.length) return null;

    const requiredMatches = Math.max(1, userTokens.length - 1);
    let bestMatch = null;

    for (const saved of safeAnswers) {
      const savedTokens = normalizeWords(saved).split(" ").filter(Boolean);
      if (!savedTokens.length) continue;

      // Broji svaku riječ najviše onoliko puta koliko se pojavljuje u spremljenom odgovoru.
      const available = new Map();
      savedTokens.forEach(token => available.set(token, (available.get(token) || 0) + 1));

      let matchedCount = 0;
      for (const token of userTokens) {
        const left = available.get(token) || 0;
        if (left <= 0) continue;
        matchedCount += 1;
        available.set(token, left - 1);
      }

      if (matchedCount < requiredMatches) continue;

      if (!bestMatch || matchedCount > bestMatch.matchedCount) {
        bestMatch = { saved, matchedCount };
      }
    }

    return bestMatch;
  }

  function checkAnswerDetailed(question, userAnswerRaw) {
    const answers = Array.isArray(question.answers) ? question.answers : [];
    const userW = normalizeWords(userAnswerRaw);
    const userC = normalizeCollapsed(userAnswerRaw);
    if (!answers.length || !userW) {
      return { ok: false, exact: false, matched: null, reason: "" };
    }

    const flexibleWordMatch = findFlexibleWordMatch(userAnswerRaw, answers);
    let best = flexibleWordMatch
      ? { ok: true, exact: false, matched: flexibleWordMatch.saved, reason: "partial-words", dist: 0 }
      : { ok: false, exact: false, matched: null, reason: "", dist: Infinity };

    for (const saved of answers) {
      if (!saved) continue;

      const savedW = normalizeWords(saved);
      const savedC = normalizeCollapsed(saved);
      if (!savedW) continue;

      // 1) EXACT (nakon normalizacije)
      if (userW === savedW || userC === savedC) {
        return { ok: true, exact: true, matched: saved, reason: "exact" };
      }

      // 2) user sadrži spremljeni odgovor kao riječ/frazu (tvoj koncept)
      if (containsAcceptedWithLimits(userAnswerRaw, saved)) {
        best = { ok: true, exact: false, matched: saved, reason: "contains", dist: 0 };
        continue;
      }

      // 3) Višerječni odgovori dodatno prolaze kroz findFlexibleWordMatch:
      // dopuštena je najviše jedna suvišna riječ, a brojčani odgovori su izuzeti.

      // 4) tipfeleri (Onsk ~ Omsk)
      const len = Math.max(savedC.length, userC.length);
      const allowed = allowedTyposByLength(len);
      const userWordCount = userW.split(" ").filter(Boolean).length;
      const savedWordCount = savedW.split(" ").filter(Boolean).length;
      const tooManyExtraWords = !isPureNumericAnswer(saved) && userWordCount > savedWordCount + 1;

      if (allowed > 0 && !tooManyExtraWords) {
        const d = levenshtein(userC, savedC);
        if (d <= allowed && len >= 5) {
          if (!best.ok || d < best.dist) {
            best = { ok: true, exact: false, matched: saved, reason: "typo", dist: d };
          }
        }
      }
    }

    if (best.ok) return best;
    return { ok: false, exact: false, matched: null, reason: "" };
  }

  function handleAbcAnswer(selectedButton, selectedKey) {
    if (!isAbcMode() || !currentQuestion || !currentQuestion.abcOptions) return;
    if (isFiniteQuestionMode() && quizFinished) return;

    const feedbackEl = document.getElementById("answer-feedback");
    if (!feedbackEl) return;

    const answeredQuestion = currentQuestion;
    const correctKey = answeredQuestion.correctAnswerKey;
    const selectedAnswer = answeredQuestion.abcOptions[selectedKey] || "";
    const result = {
      ok: selectedKey === correctKey,
      exact: selectedKey === correctKey,
      matched: selectedKey === correctKey ? selectedAnswer : null,
      reason: "abc"
    };

    const answerButtons = document.querySelectorAll(".abc-answer-button");
    answerButtons.forEach(button => {
      button.disabled = true;
      if (button.dataset.answerKey === correctKey) button.classList.add("correct");
    });
    if (!result.ok) selectedButton.classList.add("incorrect");

    scoreTotal++;
    if (result.ok) scoreCorrect++;
    else scoreWrong++;

    updateScoreUI();
    recordLocalAnswer(answeredQuestion, selectedAnswer, result, false, selectedKey);
    markQuizTrackingInteraction();
    void updateQuizTracking();
    void saveQuizAnswer(answeredQuestion, selectedAnswer, result, false);
    logAnswerHistory(selectedAnswer, result, false, selectedKey);

    feedbackEl.textContent = result.ok ? tr("correct") : tr("incorrect");
    feedbackEl.classList.toggle("correct", result.ok);
    feedbackEl.classList.toggle("incorrect", !result.ok);

    window.setTimeout(() => {
      if (currentQuestion !== answeredQuestion) return;
      if (isFiniteQuestionMode() && quizFinished) return;
      setQuizInteractionEnabled(true);
      loadNextQuestion();
    }, 650);
  }

  function handleSubmitAnswer() {
    if (isFiniteQuestionMode() && quizFinished) return;
    if (!currentQuestion) return;

    const input = document.getElementById("answer-input");
    const feedbackEl = document.getElementById("answer-feedback");
    if (!input || !feedbackEl) return;

    const userAnswerRaw = input.value.trim();
    if (!userAnswerRaw) return;

    clearActiveAtomicJokerHint();
    setAtomicJokerOpen(false);
    forceResumeTimerFromTyping();

    const res = checkAnswerDetailed(currentQuestion, userAnswerRaw);

    scoreTotal++;
    if (res.ok) scoreCorrect++;
    else scoreWrong++;

    const answeredQuestion = currentQuestion;
    updateScoreUI();
    recordLocalAnswer(answeredQuestion, userAnswerRaw, res, false);
    markQuizTrackingInteraction();
    void updateQuizTracking();
    void saveQuizAnswer(answeredQuestion, userAnswerRaw, res, false);
    logAnswerHistory(userAnswerRaw, res, false);
    if (currentMode === "daily30") {
      currentQuestion = null;
      setQuizInteractionEnabled(false);
    }

    if (res.ok) {
      feedbackEl.textContent = res.exact ? tr("correct") : tr("accepted");
      feedbackEl.classList.toggle("correct", true);
      feedbackEl.classList.toggle("incorrect", false);
    } else {
      feedbackEl.textContent = tr("incorrect");
      feedbackEl.classList.toggle("correct", false);
      feedbackEl.classList.toggle("incorrect", true);
    }

    setTimeout(() => {
      if (!isFiniteQuestionMode() && (quizFinished || currentQuestion !== answeredQuestion)) return;
      if (currentMode === "daily30" && scoreTotal >= 30) {
        finishDaily30Round();
        return;
      }
      if (isFiniteQuestionMode() && quizFinished) return;
      if (currentMode === "daily30") setQuizInteractionEnabled(true);
      loadNextQuestion();
      focusAnswerInputSoon();
    }, 600);
  }

  /* ------------------ SCORE & HISTORY UI ------------------ */

  function updateScoreUI() {
    const c = document.getElementById("score-correct");
    const t = document.getElementById("score-total");
    const cSmall = document.getElementById("score-correct-small");
    const wSmall = document.getElementById("score-wrong-small");
    const percentEl = document.getElementById("score-percent");

    if (c) c.textContent = scoreCorrect;
    if (t) t.textContent = scoreTotal;
    if (cSmall) cSmall.textContent = scoreCorrect;
    if (wSmall) wSmall.textContent = scoreWrong;

    let percent = 0;
    if (scoreTotal > 0) percent = Math.round((scoreCorrect / scoreTotal) * 100);
    if (percentEl) percentEl.textContent = percent + "% " + tr("success");
  }

  function logAnswerHistory(userAnswer, resultOrBool, skipped, selectedAnswerKey = null) {
    const list = document.getElementById("history-list");
    if (!list || !currentQuestion) return;

    const res = (typeof resultOrBool === "object" && resultOrBool)
      ? resultOrBool
      : { ok: !!resultOrBool, exact: !!resultOrBool, matched: null, reason: "" };

    const li = document.createElement("li");
    li.className = "history-item " + (skipped ? "incorrect" : (res.ok ? "correct" : "incorrect"));

    const qDiv = document.createElement("div");
    qDiv.className = "history-q";
    qDiv.textContent = currentQuestion.question || tr("questionFallback");

    const metaDiv = document.createElement("div");
    metaDiv.className = "history-meta";

    const typeLabel = currentQuestion?.type === "abc" ? "ABC" : "Blitz"; /* STORY PRIVREMENO ISKLJUČEN */
    /* TEŽINA PRIVREMENO ISKLJUČENA - sakriveno i u povijesti odgovora */
    metaDiv.innerHTML = `<span>${typeLabel}</span>`;

    const aDiv = document.createElement("div");
    aDiv.className = "history-a";
    let optionsDiv = null;

    const questionTextForFeedback = currentQuestion.question || "";
    const answers = currentQuestion.answers || [];
    const mainAnswer = answers[0] || tr("noAnswer");

    const safeUserAnswer = userAnswer || tr("emptyAnswer");

    if (skipped) {
      aDiv.innerHTML =
        `<span class="history-status history-status--wrong"><span class="history-status-icon">✗</span> ${tr("skipped")}</span><br>` +
        `<span class="label">${tr("correctAnswer")}</span> <strong>${mainAnswer}</strong>`;
    } else if (res.ok) {
      const verdictText = res.exact ? tr("correctShort") : tr("acceptedShort");

      aDiv.innerHTML =
        `<span class="label">${tr("yourAnswer")}</span> ${safeUserAnswer}<br>` +
        `<span class="history-status history-status--correct"><span class="history-status-icon">✓</span> ${verdictText}</span>`;

      // ✅ Ako nije 100% isto, prikaži odmah ispod 100% odgovor
      if (!res.exact) {
        aDiv.innerHTML += `<br><span class="label">${tr("perfectAnswer")}</span> <strong>${mainAnswer}</strong>`;
      }
    } else {
      aDiv.innerHTML =
        `<span class="label">${tr("yourAnswer")}</span> ${safeUserAnswer}<br>` +
        `<span class="history-status history-status--wrong"><span class="history-status-icon">✗</span> ${tr("incorrectShort")}</span><br>` +
        `<span class="label">${tr("correctAnswer")}</span> <strong>${mainAnswer}</strong>`;
    }

    if (currentQuestion.type === "abc" && currentQuestion.abcOptions) {
      optionsDiv = document.createElement("div");
      optionsDiv.className = "history-abc-options";
      Object.entries(currentQuestion.abcOptions).forEach(([key, value]) => {
        const option = document.createElement("div");
        option.className = "history-abc-option";
        if (key === selectedAnswerKey) option.classList.add("selected");
        if (key === currentQuestion.correctAnswerKey) option.classList.add("correct");
        if (key === selectedAnswerKey && key !== currentQuestion.correctAnswerKey) option.classList.add("incorrect");
        const marker = key === currentQuestion.correctAnswerKey ? "✓" : (key === selectedAnswerKey ? "●" : "○");
        option.textContent = `${marker} ${key}: ${value}`;
        optionsDiv.appendChild(option);
      });
    }

    const questionSnapshot = {
      id: currentQuestion.id,
      question: currentQuestion.question,
      answers: Array.isArray(currentQuestion.answers) ? [...currentQuestion.answers] : [],
      abcOptions: currentQuestion.type === "abc" && currentQuestion.abcOptions ? { ...currentQuestion.abcOptions } : null,
      selectedAnswerKey: currentQuestion.type === "abc" ? selectedAnswerKey : null,
      correctAnswerKey: currentQuestion.type === "abc" ? currentQuestion.correctAnswerKey : null,
      topic: currentQuestion.topic,
      type: currentQuestion.type
    };

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "history-actions";

    const actionRow = document.createElement("div");
    actionRow.className = "history-action-row";

    const feedbackBtn = document.createElement("button");
    feedbackBtn.type = "button";
    feedbackBtn.className = "history-feedback-btn";
    feedbackBtn.textContent = tr("feedbackBtn");

    const likeBtn = document.createElement("button");
    likeBtn.type = "button";
    likeBtn.className = "history-vote-btn";
    likeBtn.textContent = "👍";
    likeBtn.title = currentLang === "en" ? "I like this question" : "Sviđa mi se pitanje";
    likeBtn.setAttribute("aria-label", likeBtn.title);

    const dislikeBtn = document.createElement("button");
    dislikeBtn.type = "button";
    dislikeBtn.className = "history-vote-btn";
    dislikeBtn.textContent = "👎";
    dislikeBtn.title = currentLang === "en" ? "I do not like this question" : "Ne sviđa mi se pitanje";
    dislikeBtn.setAttribute("aria-label", dislikeBtn.title);

    const submitVote = async (vote, selectedBtn) => {
      if (likeBtn.disabled || dislikeBtn.disabled) return;
      likeBtn.disabled = true;
      dislikeBtn.disabled = true;

      const saved = await saveQuestionVote(questionSnapshot, vote);
      if (saved) {
        selectedBtn.classList.add("selected");
        selectedBtn.title = currentLang === "en" ? "Vote saved" : "Ocjena spremljena";
      } else {
        likeBtn.disabled = false;
        dislikeBtn.disabled = false;
      }
    };

    likeBtn.addEventListener("click", () => void submitVote("like", likeBtn));
    dislikeBtn.addEventListener("click", () => void submitVote("dislike", dislikeBtn));

    const feedbackBox = document.createElement("div");
    feedbackBox.className = "history-feedback-box";

    const feedbackTitle = document.createElement("div");
    feedbackTitle.className = "history-feedback-title";
    feedbackTitle.textContent = tr("feedbackTitle");

    const feedbackClose = document.createElement("button");
    feedbackClose.type = "button";
    feedbackClose.className = "history-feedback-close";
    feedbackClose.textContent = "×";
    feedbackClose.setAttribute("aria-label", currentLang === "en" ? "Close" : "Zatvori");

    const feedbackText = document.createElement("textarea");
    feedbackText.className = "history-feedback-textarea";
    feedbackText.placeholder = tr("feedbackPlaceholder");
    feedbackText.maxLength = 2000;

    const feedbackSend = document.createElement("button");
    feedbackSend.type = "button";
    feedbackSend.className = "history-feedback-send";
    feedbackSend.textContent = tr("feedbackSend");

    const feedbackNote = document.createElement("div");
    feedbackNote.className = "history-feedback-note";
    feedbackNote.textContent = tr("feedbackNote");

    const closeFeedback = () => {
      feedbackText.blur();
      feedbackBox.classList.remove("open");
    };

    feedbackBtn.addEventListener("click", () => {
      const willOpen = !feedbackBox.classList.contains("open");

      document.querySelectorAll(".history-feedback-box.open").forEach((box) => {
        if (box !== feedbackBox) box.classList.remove("open");
      });

      feedbackNote.classList.remove("success", "error");
      feedbackNote.textContent = tr("feedbackNote");
      feedbackBox.classList.toggle("open", willOpen);
    });

    feedbackClose.addEventListener("click", closeFeedback);

    feedbackSend.addEventListener("click", async () => {
      const message = feedbackText.value.trim();
      feedbackNote.classList.remove("success", "error");

      if (!message) {
        feedbackNote.classList.add("error");
        feedbackNote.textContent = currentLang === "en" ? "Please write a message first." : "Prvo napiši poruku.";
        return;
      }

      feedbackSend.disabled = true;
      feedbackNote.textContent = currentLang === "en" ? "Sending..." : "Šaljem...";

      try {
        if (!supabaseClient) {
          throw new Error("Supabase nije dostupan.");
        }

        const { data: { session } } = await supabaseClient.auth.getSession();
        const user = session?.user || null;
        let username = "Anonimno";

        if (user) {
          username =
            user.user_metadata?.username ||
            user.user_metadata?.user_name ||
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            "Korisnik";

          // Ako profilna tablica postoji, prednost ima ime spremljeno na računu.
          try {
            const { data: profile } = await supabaseClient
              .from("profiles")
              .select("username")
              .eq("id", user.id)
              .maybeSingle();
            if (profile?.username) username = profile.username;
          } catch (_) {}
        }

        const { data, error } = await supabaseClient.functions.invoke("send-quiz-feedback", {
          body: {
            username,
            questionId: questionSnapshot.id || null,
            question: questionTextForFeedback,
            correctAnswer: mainAnswer,
            topic: questionSnapshot.topic || null,
            questionType: questionSnapshot.type || null,
            quizMode: getTrackingQuizMode(),
            quizPlayId: activeQuizPlayId,
            sessionId: activeQuizSessionId,
            message,
            language: currentLang,
            pageUrl: window.location.href
          }
        });

        if (error) throw error;
        if (!data?.ok) throw new Error(data?.error || "Slanje nije potvrđeno.");

        feedbackText.value = "";
        feedbackNote.classList.add("success");
feedbackNote.innerHTML = currentLang === "en"
  ? "<strong>Thank you for your feedback!</strong><br>Your message has been successfully received and will help us make KvizToGo even better. Thank you for helping us improve!"
  : "<strong>Hvala na povratnim informacijama!</strong><br>Vaša poruka je uspješno zaprimljena i pomoći će nam da KvizToGo bude još bolji. Hvala što sudjelujete u njegovom razvoju! ";

        window.setTimeout(closeFeedback, 2500);
      } catch (err) {
        console.error("Greška pri slanju pohvale/primjedbe:", err);
        feedbackNote.classList.add("error");
        feedbackNote.textContent = currentLang === "en"
          ? "The message could not be sent. Please try again."
          : "Poruka nije poslana. Pokušaj ponovno.";
      } finally {
        feedbackSend.disabled = false;
      }
    });

    feedbackBox.appendChild(feedbackClose);
    feedbackBox.appendChild(feedbackTitle);
    feedbackBox.appendChild(feedbackText);
    feedbackBox.appendChild(feedbackSend);
    feedbackBox.appendChild(feedbackNote);
    actionRow.appendChild(feedbackBtn);
    actionRow.appendChild(likeBtn);
    actionRow.appendChild(dislikeBtn);
    actionsDiv.appendChild(actionRow);
    actionsDiv.appendChild(buildHistoryShareBox(questionSnapshot));
    actionsDiv.appendChild(feedbackBox);

    li.appendChild(qDiv);
    li.appendChild(metaDiv);
    li.appendChild(aDiv);
    if (optionsDiv) li.appendChild(optionsDiv);
    li.appendChild(actionsDiv);

    // Povijest ide obrnuto kronološki: najnovije odgovoreno/preskočeno pitanje je odmah ispod aktivnog pitanja.
    list.insertBefore(li, list.firstChild);
    list.scrollTop = 0;
    document.body.classList.add("quiz-results-visible");
  }

  function clearHistoryList() {
    const list = document.getElementById("history-list");
    if (list) list.innerHTML = "";
  }

  /* ------------------ RESET ------------------ */

  function resetQuiz() {
    finalizeLocalGame(false);
    void finishQuizTracking(false);
    closeMobileQuizFocus();
    setStartButtonState(false);
    stopTimer();
    resetTimerForMode();

    currentQuestion = null;
    hideAtomicJokerToolkit();
    usedQuestionIds.clear();
    resetQuestionQueue();

    typingPauseUsedForCurrentQuestion = false;

    lastDifficulty = null;
    sameDifficultyStreak = 0;

    recentTopics = [];

    scoreCorrect = 0;
    scoreWrong = 0;
    scoreTotal = 0;
    quizFinished = false;

    updateScoreUI();
    clearHistoryList();
    currentGameHistory = [];
    updateHistoryDownloadButton();
    setQuizInteractionEnabled(true);

    const questionTextEl = document.getElementById("question-text");
    const typeLabelEl = document.getElementById("question-type-label");
    const diffPillEl = document.getElementById("question-difficulty-pill");
    const imgEl = document.getElementById("question-image");
    const feedbackEl = document.getElementById("answer-feedback");
    const input = document.getElementById("answer-input");
    const abcOptions = document.getElementById("abc-answer-options");

    clearQuestionRarityUI();
    if (questionTextEl) {
      questionTextEl.dataset.messageKey = "resetMessage";
      questionTextEl.innerHTML = tr("resetMessage");
    }
    if (typeLabelEl) typeLabelEl.textContent = tr("typeDash");
    if (abcOptions) abcOptions.innerHTML = "";
    updateDailyQuestionProgress();
    if (diffPillEl) diffPillEl.textContent = "";
    if (imgEl) { imgEl.src = ""; imgEl.style.display = "none"; }
    if (feedbackEl) { feedbackEl.textContent = ""; feedbackEl.classList.remove("correct", "incorrect"); }
    if (input) input.value = "";
    showNextQuizzes();
  }
  // Gumb "Moj profil"
document.getElementById("profile-btn").addEventListener("click", async () => {
    if (!supabaseClient) {
        window.location.href = "login.html?redirect=profil.html";
        return;
    }

    try {
        const { data } = await supabaseClient.auth.getSession();

        if (data.session) {
            window.location.href = "profil.html";
        } else {
            window.location.href = "login.html?redirect=profil.html";
        }
    } catch (error) {
        console.warn("Provjera prijave nije uspjela:", error);
        window.location.href = "login.html?redirect=profil.html";
    }
});
