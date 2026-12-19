<section class="daily30-panel open" id="daily30-panel" aria-label="Dnevnih 30">
        <div class="daily30-choice-bar">
          <button class="daily30-choice active" id="daily30-current-choice" type="button" data-i18n="dailyPlayToday">Igraj današnji</button>
          <button class="daily30-choice" id="daily30-archive-choice" type="button" data-i18n="dailyPlayPast">Odigraj prošle kvizove</button>
        </div>
        <div class="daily30-selection-note" id="daily30-selection-note">Današnji set od 30 pitanja spreman je za igru.</div>

        <div class="daily30-history" id="daily30-history">
          <div class="daily30-calendar">
            <div class="daily30-calendar-head">
              <button class="daily30-month-nav" id="daily30-month-prev" type="button" aria-label="Prethodni mjesec" data-i18n-aria-label="previousMonth">‹</button>
              <div class="daily30-month-label" id="daily30-month-label">—</div>
              <button class="daily30-month-nav" id="daily30-month-next" type="button" aria-label="Sljedeći mjesec" data-i18n-aria-label="nextMonth">›</button>
            </div>
            <div class="daily30-weekdays" aria-hidden="true"><span data-i18n="weekdayMon">PO</span><span data-i18n="weekdayTue">UT</span><span data-i18n="weekdayWed">SR</span><span data-i18n="weekdayThu">ČE</span><span data-i18n="weekdayFri">PE</span><span data-i18n="weekdaySat">SU</span><span data-i18n="weekdaySun">NE</span></div>
            <div class="daily30-days" id="daily30-days"></div>
          </div>
        </div>

        <div class="daily30-name-card" id="daily30-name-card">
          <div class="daily30-name-title" data-i18n="dailyNameTitle">Kako želiš da piše na ljestvici?</div>
          <div class="daily30-name-copy" data-i18n="dailyNameCopy">Bez računa i prijave — ime vrijedi samo na ovom uređaju. Ime mora imati 3–20 znakova i smije sadržavati samo slova i brojeve.</div>
          <div class="daily30-name-row">
            <input class="daily30-name-input" id="daily30-name-input" type="text" maxlength="20" autocomplete="nickname" placeholder="Tvoje ime" data-i18n-placeholder="dailyNamePlaceholder">
            <button class="daily30-name-save" id="daily30-name-save" type="button" data-i18n="dailyNameSave">Spremi</button>
          </div>
        </div>
        <button class="daily30-name-edit" id="daily30-name-edit" type="button" data-i18n="dailyNameEdit">Promijeni ime na ljestvici</button>
      </section>
