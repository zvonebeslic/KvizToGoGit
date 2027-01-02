// A preview opens the matching game. Only the game accepts and scores answers.
(() => {
  const section = document.getElementById("kt-next");
  if (!section) return;
  const list = section.querySelector(".kt-next-list");
  const topics = JSON.parse(section.querySelector("script").textContent);
  const recentKey = "ktg_next_topics_v1";
  const pendingKey = "ktg_next_question_v1";
  const keys = ["A", "B", "C"];
  const specialTopics = {procjena: "Procjena", "izbaci-uljeza": "Izbaci uljeza"};
  const specialBanks = new Map();
  let loading = null;
  let leaving = false;

  function read(key) {
    try { return JSON.parse(sessionStorage.getItem(key)); }
    catch { return null; }
  }

  // Require a recent selection in this tab. Use the destination bank's answers.
  function takePending(topic) {
    if (!topic || !location.hash.startsWith("#igraj-")) return;
    const token = location.hash.slice(7);
    history.replaceState(history.state, "", location.pathname + location.search);
    const pending = read(pendingKey);
    if (!pending || pending.token !== token || pending.topic !== topic) return;
    sessionStorage.removeItem(pendingKey);
    if (!Number.isFinite(pending.time) || Date.now() - pending.time > 120000) return;
    return pending;
  }

  function take(topic, pool) {
    const pending = takePending(topic);
    if (!pending) return;
    return pool.find(q => q.abcThemeEligible && q.topic === topic &&
      q.id === pending.id && q.question === pending.question);
  }

  function takeSpecial(slug, pool) {
    if (!Object.hasOwn(specialTopics, slug)) return;
    const pending = takePending(specialTopics[slug]);
    if (!pending) return;
    return pool.find(q => q.id === pending.id && q.question === pending.question && validSpecial(slug, q));
  }

  function play([topic, slug, kind], q, button) {
    if (leaving) return;
    leaving = true;
    for (const b of list.querySelectorAll("button")) b.disabled = true;
    button.setAttribute("aria-busy", "true");
    const target = new URL("kvizovi/" + (kind === "special" ? "" : "abc-") + slug + ".html", document.baseURI);
    try {
      const token = crypto.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2);
      sessionStorage.setItem(pendingKey, JSON.stringify({
        token, topic, time: Date.now(), id: q.id, question: q.question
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
      b.removeAttribute("aria-busy");
    }
  });

  function card(topic, q) {
    const article = document.createElement("article");
    article.className = "kt-next-card";
    const question = document.createElement("p");
    question.id = "kt-next-" + topic[1];
    question.lang = "hr";
    question.textContent = q.question;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.labelHr = "Odgovori";
    button.dataset.labelEn = "Answer";
    button.textContent = document.documentElement.lang === "en" ? button.dataset.labelEn : button.dataset.labelHr;
    button.setAttribute("aria-describedby", question.id);
    button.addEventListener("click", () => play(topic, q, button));
    if (topic[2] === "special") {
      const label = document.createElement("small");
      label.className = "kt-next-category";
      label.textContent = topic[0];
      article.append(label);
    }
    article.append(question, button);
    return article;
  }

  function validSpecial(slug, q) {
    if (!q || !Number.isSafeInteger(q.id) || typeof q.question !== "string" || !q.question.trim()) return false;
    if (slug === "procjena") return [q.answer, q.min, q.max].every(Number.isFinite) && q.min <= q.answer && q.answer <= q.max;
    return slug === "izbaci-uljeza" && /^[A-E]$/.test(q.correct) && Array.isArray(q.options) &&
      q.options.length === 5 && q.options.every(o => typeof o === "string" && o.trim()) && q.explanation;
  }

  async function fetchSpecial(slug) {
    const response = await fetch("posebni-kvizovi/" + slug + ".json", {cache: "no-cache", priority: "low"});
    if (!response.ok) throw new Error(slug);
    const rows = await response.json();
    return Array.isArray(rows) ? rows.filter(q => validSpecial(slug, q)) : [];
  }

  async function candidates([topic, slug, kind], pool) {
    if (kind === "special") {
      if (!Object.hasOwn(specialTopics, slug)) return [];
      if (!specialBanks.has(slug)) {
        specialBanks.set(slug, fetchSpecial(slug).catch(error => {
          specialBanks.delete(slug);
          throw error;
        }));
      }
      return specialBanks.get(slug);
    }
    const loaded = pool.filter(q => q.abcThemeEligible && q.topic === topic);
    if (loaded.length) return loaded;
    const file = topic === "Povijest" ? "povijest" : topic;
    const response = await fetch("ABC pitanja/" + file + ".json", {cache: "no-cache", priority: "low"});
    if (!response.ok) throw new Error(file);
    const rows = await response.json();
    return rows.map((q, i) => ({
      id: "abc-" + slug + "-" + (q.id ?? i), question: q.question,
      image: q.image, abcOptions: q.answers, correctAnswerKey: q.correct_answer
    }));
  }

  // Suggestions belong to the page, not to a round. A quick start or reset
  // reuses the visible cards or the same in-flight request.
  function show(options) {
    if (!section.hidden || leaving) return;
    return loading ??= populate(options).finally(() => { loading = null; });
  }

  async function populate({pool = [], history = []} = {}) {
    const {quizTopic, scrollSource, game, quizMode} = document.body.dataset;
    const previous = read(recentKey);
    const recent = Array.isArray(previous) ? previous : [];
    const available = topics.filter(([key, slug, kind]) =>
      (key !== "Umjetnost" || String(quizMode || "").startsWith("abc_")) &&
      key !== quizTopic && key + ".json" !== scrollSource && !(kind === "special" && game === slug));
    // Prefer topics absent from the last three groups, then use the oldest ones.
    const fresh = available.filter(([key]) => !recent.includes(key));
    const reserved = available.filter(([key]) => recent.includes(key))
      .sort((a, b) => recent.indexOf(a[0]) - recent.indexOf(b[0]));
    const used = new Set(history.map(q => q.question?.trim()).filter(Boolean));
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
      banks.forEach((bank, index) => {
        const [, , kind] = batch[index];
        const valid = bank.filter(q => !q.image && q.question && !used.has(q.question.trim()) &&
          (kind === "special" || (!blocked.has(q.id) && !(seen?.playedAt?.[q.id] > cutoff) &&
          keys.includes(q.correctAnswerKey) && keys.every(k => q.abcOptions?.[k]?.trim()))));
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

  window.KvizNext = {show, take, takeSpecial};
})();
