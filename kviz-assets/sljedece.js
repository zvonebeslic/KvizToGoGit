// Offer real first questions only after the current round ends.
(() => {
  const section = document.getElementById("kt-next");
  if (!section) return;
  const list = section.querySelector(".kt-next-list");
  const topics = JSON.parse(section.querySelector("script").textContent);
  const recentKey = "ktg_next_topics_v1";
  const pendingKey = "ktg_next_answer_v1";
  const keys = ["A", "B", "C"];
  let revision = 0;
  let leaving = false;

  function read(key) {
    try { return JSON.parse(sessionStorage.getItem(key)); }
    catch { return null; }
  }

  function hide() {
    revision++;
    section.hidden = true;
    list.replaceChildren();
    leaving = false;
  }

  // Never start from a public URL alone. Match the actual question and options
  // again on the destination page and consume the choice exactly once.
  function take(topic, pool) {
    if (!topic || !location.hash.startsWith("#igraj-")) return;
    const token = location.hash.slice(7);
    history.replaceState(history.state, "", location.pathname + location.search);
    const pending = read(pendingKey);
    if (!pending || pending.token !== token || pending.topic !== topic) return;
    sessionStorage.removeItem(pendingKey);
    if (!pending.options || !Number.isFinite(pending.time) ||
        Date.now() - pending.time > 120000 || !keys.includes(pending.choice)) return;
    const question = pool.find(q => q.topic === topic && q.id === pending.id &&
      q.question === pending.question && keys.every(k => q.abcOptions[k] === pending.options[k]));
    if (question) return {question, choice: pending.choice};
  }

  function play([topic, slug], q, choice, button) {
    if (leaving) return;
    leaving = true;
    for (const b of list.querySelectorAll("button")) b.disabled = true;
    button.setAttribute("aria-pressed", "true");
    const target = new URL("kvizovi/abc-" + slug + ".html", document.baseURI);
    try {
      const token = crypto.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2);
      sessionStorage.setItem(pendingKey, JSON.stringify({
        token, topic, time: Date.now(), id: q.id, question: q.question, options: q.abcOptions, choice
      }));
      target.hash = "igraj-" + token;
    } catch {
      // Storage disabled: the topic page is still playable manually.
    }
    location.assign(target.href);
  }

  window.addEventListener("pageshow", event => {
    if (!event.persisted || !leaving) return;
    leaving = false;
    for (const b of list.querySelectorAll("button")) {
      b.disabled = false;
      b.removeAttribute("aria-pressed");
    }
  });

  function card(topic, q) {
    const article = document.createElement("article");
    article.className = "kt-next-card";
    const heading = document.createElement("h3");
    heading.dataset.labelHr = topic[2];
    heading.dataset.labelEn = topic[3];
    heading.textContent = document.documentElement.lang === "en" ? topic[3] : topic[2];
    const question = document.createElement("p");
    question.lang = "hr";
    question.textContent = q.question;
    article.append(heading, question);
    for (const key of keys) {
      const button = document.createElement("button");
      button.type = "button";
      button.lang = "hr";
      const letter = document.createElement("b");
      letter.textContent = key;
      button.append(letter, q.abcOptions[key]);
      button.addEventListener("click", () => play(topic, q, key, button));
      article.append(button);
    }
    return article;
  }

  async function candidates([topic, slug], pool) {
    const loaded = pool.filter(q => q.abcThemeEligible && q.topic === topic);
    if (loaded.length) return loaded;
    const file = topic === "Povijest" ? "povijest" : topic;
    const response = await fetch("ABC pitanja/" + file + ".json", {cache: "no-cache"});
    if (!response.ok) throw new Error(file);
    const rows = await response.json();
    return rows.map((q, i) => ({
      id: "abc-" + slug + "-" + (q.id ?? i), question: q.question,
      image: q.image, abcOptions: q.answers, correctAnswerKey: q.correct_answer
    }));
  }

  async function show({pool = [], history = []} = {}) {
    hide();
    const current = revision;
    const {quizTopic, scrollSource} = document.body.dataset;
    const previous = read(recentKey);
    const recent = Array.isArray(previous) ? previous : [];
    const available = topics.filter(([key]) => key !== quizTopic && key + ".json" !== scrollSource);
    // Prefer topics absent from the last three groups, then use the oldest ones.
    const fresh = available.filter(([key]) => !recent.includes(key));
    const reserved = available.filter(([key]) => recent.includes(key))
      .sort((a, b) => recent.indexOf(a[0]) - recent.indexOf(b[0]));
    const used = new Set(history.map(q => q.question.trim()));
    const lastText = document.querySelector("#question-text")?.textContent;
    if (lastText) used.add(lastText.trim());
    let seen;
    try { seen = JSON.parse(localStorage.getItem("bpqm_seen_v1")); } catch {}
    const blocked = new Set(Array.isArray(seen?.recent) ? seen.recent.slice(-12) : []);
    const cutoff = Date.now() - 3 * 60 * 60 * 1000;
    const selected = [];
    while (selected.length < 3 && (fresh.length || reserved.length)) {
      const batch = [];
      while (batch.length < 3 - selected.length && (fresh.length || reserved.length)) {
        batch.push(fresh.length ? fresh.splice(Math.floor(Math.random() * fresh.length), 1)[0] : reserved.shift());
      }
      const banks = await Promise.all(batch.map(t => candidates(t, pool).catch(() => [])));
      if (current !== revision) return;
      banks.forEach((bank, index) => {
        const valid = bank.filter(q => !q.image && q.question && !used.has(q.question.trim()) &&
          !blocked.has(q.id) && !(seen?.playedAt?.[q.id] > cutoff) &&
          keys.includes(q.correctAnswerKey) && keys.every(k => q.abcOptions?.[k]?.trim()));
        if (!valid.length) return;
        const q = valid[Math.floor(Math.random() * valid.length)];
        used.add(q.question.trim());
        selected.push([batch[index], q]);
      });
    }
    if (!selected.length) return;
    const offered = selected.map(([topic]) => topic[0]);
    const nextRecent = recent.filter(t => !offered.includes(t)).concat(offered).slice(-9);
    try { sessionStorage.setItem(recentKey, JSON.stringify(nextRecent)); } catch {}
    list.replaceChildren(...selected.map(([topic, q]) => card(topic, q)));
    section.hidden = false;
  }

  window.KvizNext = {show, hide, take};
})();
