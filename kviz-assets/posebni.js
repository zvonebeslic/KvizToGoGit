(() => {
  'use strict';
  const get = id => document.getElementById('special-' + id);
  const status = get('status'), box = get('game'), question = document.getElementById('question-text');
  const feedback = get('feedback'), next = get('next');
  const historyList = document.getElementById('history-list');
  const empty = get('empty'), reset = get('reset');
  const totals = ['points','attempts','rate','points-small','misses'].map(get);
  const form = get('form'), input = get('answer'), options = get('options');
  const mode = document.body.dataset.game;
  const estimate = mode === 'procjena';
  let tracker = null, intentAt = null;
  const fmt = new Intl.NumberFormat('hr-HR', {maximumFractionDigits: 10});
  let bank = [], queue = [], index = 0, attempts = 0, points = 0, locked = false;

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function parseNumber(raw, expected) {
    let s = raw.trim().replace(/−/g, '-').replace(/[\s\u00a0\u202f]+/g, ' ');
    if (/^[+-]?\d{1,3}(?: \d{3})+(?:[.,]\d+)?$/.test(s)) s = s.replace(/ /g, '');
    if (s.includes(',')) {
      if (/^[+-]?\d{1,3}(?:,\d{3})+\.\d+$/.test(s)) {
        s = s.replace(/,/g, '');
      } else {
        if (/^[+-]?\d{1,3}(?:\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, '');
        s = s.replace(',', '.');
      }
    } else if (/^[+-]?[1-9]\d{0,2}(?:\.\d{3})+$/.test(s)) {
      // A single dot followed by three digits is ambiguous. In decimal
      // questions below 1000 it is a decimal point, e.g. 1.852 km/h.
      // Keep Croatian grouping for integers and repeated separators.
      if (Number.isInteger(expected) || Math.abs(expected) >= 1000 ||
          s.indexOf('.') !== s.lastIndexOf('.')) {
        s = s.replace(/\./g, '');
      }
    }
    return /^[+-]?\d+(?:\.\d+)?$/.test(s) ? Number(s) : NaN;
  }

  function answerLimits(item) {
    // Only whole values inside the original tolerance are accepted for whole answers.
    return Number.isInteger(item.answer)
      ? [Math.ceil(item.min), Math.floor(item.max)]
      : [item.min, item.max];
  }

  function updateScore() {
    const values = [points, attempts, (attempts ? Math.round(100 * points / attempts) : 0) + ' % uspješnosti', points, attempts - points];
    totals.forEach((node, i) => { node.textContent = values[i]; });
  }

  function logAnswer(ok, chosen, expected) {
    const item = queue[index];
    const row = document.createElement('li');
    row.className = 'history-item ' + (ok ? 'correct' : 'incorrect');
    const title = document.createElement('div');
    title.className = 'history-q';
    title.textContent = item.question;
    const verdict = document.createElement('p');
    verdict.className = 'history-status ' + (ok ? 'history-status--correct' : 'history-status--wrong');
    verdict.textContent = ok ? '✓ Točno' : '✗ Netočno';
    const response = document.createElement('p');
    response.className = 'history-a';
    response.textContent = 'Tvoj odgovor: ' + chosen + ' · Točan odgovor: ' + expected;
    row.append(title, verdict, response);
    if (!estimate) {
      const explanation = document.createElement('p');
      explanation.textContent = item.explanation;
      row.append(explanation);
    }
    historyList.prepend(row);
    empty.hidden = true;
  }
  function show(focus = false) {
    const item = queue[index];
    updateScore();
    feedback.textContent = '';
    next.hidden = true;
    locked = false;
    question.textContent = item.question;
    if (estimate) {
      form.hidden = false;
      form.querySelector('button').disabled = false;
      input.disabled = false;
      input.value = '';
      get('unit').textContent = item.unit ? '(' + item.unit + ')' : '';
      const [min] = answerLimits(item);
      input.inputMode = min < 0 ? 'text' : Number.isInteger(item.answer) ? 'numeric' : 'decimal';
    } else {
      options.replaceChildren(...shuffle(item.options.map((label, original) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.dataset.option = String(original);
        button.addEventListener('click', () => choose(button));
        return button;
      })));
    }
    if (focus) question.focus();
  }
  function answered(ok, message, chosen, expected, exact = ok) {
    const item = queue[index], seconds = intentAt === null ? null : (performance.now() - intentAt) / 1000;
    void tracker?.answer({id:item.id, question:item.question, chosen, expected, correct:ok, exact,
      answerSeconds: seconds !== null && seconds >= 0 && seconds < 300 ? seconds : null,
      reason: exact ? 'exact' : ok ? 'tolerance' : 'wrong'});
    locked = true;
    attempts++;
    if (ok) points++;
    updateScore();
    logAnswer(ok, chosen, expected);
    feedback.textContent = (ok ? 'Točno! ' : 'Netočno. ') + message;
    next.textContent = index + 1 === queue.length ? 'Prikaži rezultat' : 'Sljedeće pitanje';
    next.hidden = false;
    next.focus();
  }
  function choose(button) {
    if (locked) return;
    const item = queue[index];
    const correct = 'ABCDE'.indexOf(item.correct);
    for (const option of options.querySelectorAll('button')) {
      option.disabled = true;
      if (Number(option.dataset.option) === correct) {
        option.dataset.result = 'correct';
        option.textContent += ' ✓';
      } else if (option === button) {
        option.dataset.result = 'wrong';
        option.textContent += ' ✗';
      }
    }
    answered(Number(button.dataset.option) === correct,
      'Uljez je ' + item.options[correct] + '. ' + item.explanation,
      item.options[Number(button.dataset.option)], item.options[correct]);
  }
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (locked) return;
    const item = queue[index];
    const value = parseNumber(input.value, item.answer);
    if (!Number.isFinite(value)) {
      feedback.textContent = 'Upiši broj bez mjerne jedinice. Za decimale možeš koristiti zarez.';
      input.focus();
      return;
    }
    if (Number.isInteger(item.answer) && !Number.isInteger(value)) {
      feedback.textContent = 'Za ovo pitanje upiši cijeli broj.';
      input.focus();
      return;
    }
    const [min, max] = answerLimits(item);
    const ok = value >= min && value <= max;
    const unit = item.unit ? ' ' + item.unit : '';
    const range = min === max ? '' : ' Prihvatljiv raspon: ' + fmt.format(min) + ' do ' + fmt.format(max) + unit + '.';
    input.disabled = true;
    form.querySelector('button').disabled = true;
    answered(ok, 'Točan odgovor: ' + fmt.format(item.answer) + unit + '.' + range,
      fmt.format(value) + unit, fmt.format(item.answer) + unit, value === item.answer);
  });
  next.addEventListener('click', () => {
    if (index === queue.length) {
      restart(true);
      return;
    }
    if (!locked) return;
    index++;
    if (index < queue.length) {
      tracker?.interact();
      intentAt=performance.now();
      show(true);tracker?.view?.(queue[index]?.id);
    } else {
      void tracker?.finish(true);
      if (form) form.hidden = true;
      if (options) options.replaceChildren();
      question.textContent = 'Završio si svih ' + queue.length + ' pitanja.';
      feedback.textContent = 'Rezultat: ' + points + ' od ' + attempts + '.';
      next.textContent = 'Igraj ponovno';
      question.focus();
    }
  });
  reset.addEventListener('click', () => restart(true));
  input?.addEventListener('focus',()=>tracker?.interact());
  input?.addEventListener('input', () => {intentAt??=performance.now();tracker?.interact();});
  document.addEventListener('visibilitychange',()=>{
    intentAt=null;
    if(!box.hidden)tracker?.view?.(queue[index]?.id,{start:false});
  });
  window.addEventListener('pagehide', event => {
    if (!event.persisted) void tracker?.finish(false);
  });
  function restart(focus = false, opening) {
    void tracker?.finish(false);
    intentAt=null;
    tracker = window.KvizSpecialTracking?.create({mode: estimate ? 'procjena' : 'izbaci_uljeza'});
    queue = opening ? [opening, ...shuffle(bank.filter(q => q.id !== opening.id))] : shuffle(bank);
    index = attempts = points = 0;
    historyList.replaceChildren();
    empty.hidden = false;
    show(focus);
    tracker?.view?.(queue[0]?.id,{start:focus});
    window.KvizNext?.show({history:[queue[0]]});
  }
  async function load() {
    try {
      const response = await fetch(document.body.dataset.bank);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const rows = await response.json();
      if (!Array.isArray(rows) || !rows.length || new Set(rows.map(x => x.id)).size !== rows.length ||
          !rows.every(x => x.question && (estimate
            ? [x.answer, x.min, x.max].every(Number.isFinite) && x.min <= x.answer && x.answer <= x.max
            : Array.isArray(x.options) && x.options.length === 5 && /^[A-E]$/.test(x.correct) && x.explanation))) {
        throw new Error('Neispravna baza pitanja');
      }
      bank = rows;
      status.hidden = true;
      box.hidden = false;
      restart(false, window.KvizNext?.takeSpecial(mode,bank));
    } catch (error) {
      status.textContent = 'Pitanja se nisu mogla učitati. ';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = 'Pokušaj ponovno';
      retry.addEventListener('click', () => { status.textContent = 'Učitavam pitanja…'; load(); });
      status.append(retry);
      console.error(error);
    }
  }
  load();
})();
