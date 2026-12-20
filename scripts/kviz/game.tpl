<section class="quiz-main-grid">
    <section class="quiz-card" id="quiz-card">
      <header class="quiz-card-header">
        <div class="quiz-card-title-block">
          <h2 class="quiz-card-title" id="quiz-title">Blitz kviz</h2>
          <p class="quiz-card-subtitle" id="quiz-mode-label">Brza pitanja u 60 sekundi</p>
        </div>
        <div class="timer-pill" id="timer-pill">
          <span class="timer-label" data-i18n="timeLabel">Vrijeme</span>
          <span class="timer-value" id="timer-value">60.0</span>
        </div>
      </header>

      <div class="question-container">
        <img src="" alt="" id="question-image" class="question-image" style="display:none;">
        <div class="question-text-wrap">
          <div class="question-text-label" data-i18n="questionLabel">Pitanje:</div>
          <div class="question-text" id="question-text">
            <span data-i18n-html="initialQuestion">Klikni <strong>“Kreni s kvizom”</strong> ispod kako bi započeo igru.</span>
          </div>
          <div class="question-meta" id="question-meta">
            <span id="question-type-label">Tip: —</span>
            <span class="question-rarity-badge" id="question-rarity-badge" hidden></span>
            <span class="daily30-question-progress" id="daily30-question-progress" hidden>Pitanje 1/30</span>
            <!-- TEŽINA PRIVREMENO ISKLJUČENA
            <span class="difficulty-pill" id="question-difficulty-pill">Težina —/5</span>
            -->
          </div>
        </div>
      </div>

      <button class="btn btn--accent btn--small btn-start-inline" id="btn-start" disabled data-i18n="startBtn">Kreni s kvizom</button>

      <div class="answer-wrap">
        <div class="answer-input-row">
          <input type="text" id="answer-input" disabled placeholder="Upiši svoj odgovor..." autocomplete="off" data-i18n-placeholder="answerPlaceholder">
          <button class="btn btn--accent btn--icon" id="btn-submit-answer" disabled title="Potvrdi odgovor" aria-label="Potvrdi odgovor" data-i18n-title="submitAnswer" data-i18n-aria-label="submitAnswer"><span class="submit-checkmark">✓</span></button>
        </div>
        
        <div class="answer-feedback" id="answer-feedback"></div>
      </div>

      <div class="control-row">
        <div class="control-row-left">
          <button class="btn btn--ghost btn--small" id="btn-skip" disabled data-i18n="skipBtn">Preskoči pitanje</button>
        </div>
        <div class="control-row-right">
          <button class="btn btn--ghost btn--small" id="btn-reset" data-i18n="resetBtn">Reset kviza</button>
        </div>
      </div>
    </section>

    <aside class="sidebar-card">
      <h2 id="history-title" data-i18n="resultsTitle">Rezultati & povijest</h2>
      <div class="score-summary">
        <div>
          <div class="score-summary-main"><span id="score-correct">0</span>/<span id="score-total">0</span> <span data-i18n="correctPlural">točnih</span></div>
          <div style="font-size:0.75rem; color:var(--text-muted);" id="score-percent">0% uspješnosti</div>
        </div>
        <div class="score-summary-badges">
          <span class="score-badge score-badge--green">✓ <span id="score-correct-small">0</span></span>
          <span class="score-badge score-badge--red">✗ <span id="score-wrong-small">0</span></span>
        </div>
      </div>

      <ul class="history-list" id="history-list" tabindex="0" aria-labelledby="history-title"></ul>
      <div class="history-download-wrap">
        <button class="history-download-btn" id="download-history-btn" type="button" disabled>
          📥 Preuzmi cijelu odigranu povijest
        </button>
        <div class="history-download-note" id="history-download-note">
          Sva pitanja i odgovori iz trenutačne partije spremit će se u jednu dugu PNG sliku.
        </div>
        <button class="history-result-share-btn" id="share-result-btn" type="button" disabled>
          📤 Podijeli rezultat
        </button>
      </div>
    </aside>
    <!--NEXT-->
  </section>
