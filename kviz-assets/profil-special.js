(() => {
  'use strict';
  const modes = Object.freeze(['pub_quiz', 'procjena', 'izbaci_uljeza', 'zastave']);
  const blank = () => ({gamesPlayed:0, finishedGames:0, viewedQuestions:0, totalCorrect:0, totalWrong:0, bestScore:0, bestTotal:0, bestPercent:0, longestStreak:null, durationSeconds:0, discoveredQuestionIds:[]});
  const empty = () => Object.fromEntries(modes.map(mode => [mode, blank()]));
  const count = n => Math.max(0, Math.trunc(Number(n) || 0));

  function aggregate(plays, answers) {
    const totals = empty(), sessions = new Map(), ordered = new Map();
    for (const play of plays) {
      const mode = play.quiz_mode;
      if (!modes.includes(mode) || !play.id || sessions.has(String(play.id))) continue;
      const correct = count(play.correct_answers), wrong = count(play.wrong_answers), total = correct + wrong;
      const result = totals[mode], percent = total ? Math.round(100 * correct / total) : 0;
      result.gamesPlayed++;
      if (play.completed === true) result.finishedGames++;
      result.viewedQuestions += Math.max(total,count(play.viewed_questions));
      result.totalCorrect += correct;
      result.totalWrong += wrong;
      result.durationSeconds += count(play.duration_seconds);
      if (correct > result.bestScore || (correct === result.bestScore && percent > result.bestPercent) || (correct === result.bestScore && percent === result.bestPercent && total > result.bestTotal)) {
        Object.assign(result, {bestScore:correct, bestTotal:total, bestPercent:percent});
      }
      sessions.set(String(play.id), {mode, correct, wrong});
    }
    const ids = new Set();
    const discovered = Object.fromEntries(modes.map(mode => [mode, new Set()]));
    for (const row of answers) {
      const playId = String(row.quiz_play_id || '');
      const session = sessions.get(playId);
      if (!session || row.quiz_mode !== session.mode || row.was_skipped === true || row.id == null || ids.has(String(row.id))) continue;
      ids.add(String(row.id));
      const rowStats = ordered.get(playId) || {correct:0,wrong:0,streak:0,best:0};
      if (row.is_correct === true) { rowStats.correct++; rowStats.streak++; }
      else { rowStats.wrong++; rowStats.streak = 0; }
      rowStats.best = Math.max(rowStats.best, rowStats.streak);
      ordered.set(playId, rowStats);
      if (row.question_id) {
        const question = String(row.question_id);
        discovered[session.mode].add(question.startsWith(session.mode + ':') ? question : session.mode + ':' + question);
      }
    }
    for (const mode of modes) {
      totals[mode].discoveredQuestionIds = [...discovered[mode]];
      let best = 0;
      for (const [id, session] of sessions) {
        if (session.mode !== mode) continue;
        const detail = ordered.get(id) || {correct:0,wrong:0,best:0};
        if (detail.correct !== session.correct || detail.wrong !== session.wrong) { best = null; break; }
        best = Math.max(best, detail.best);
      }
      totals[mode].longestStreak = best;
    }
    return totals;
  }

  async function fetchAll(query) {
    const rows = [], batch = 250;
    for (let offset = 0;; offset += batch) {
      const {data, error} = await query().range(offset, offset + batch - 1);
      if (error) throw error;
      if (!Array.isArray(data)) throw new Error('Invalid quiz statistics');
      rows.push(...data);
      if (data.length < batch) return rows;
    }
  }

  function combine(plays, answers, localRuns) {
    const sessions = new Map();
    for (const play of plays) {
      if (!play.id || !modes.includes(play.quiz_mode)) continue;
      const key = play.quiz_mode + ":" + (play.session_id || play.id);
      const prior = sessions.get(key);
      const size = row => count(row.correct_answers) + count(row.wrong_answers);
      if (!prior || size(play) > size(prior) || (size(play) === size(prior) && play.completed && !prior.completed)) sessions.set(key, play);
    }
    for (const run of localRuns) {
      if (!run?.sessionId || !modes.includes(run.mode) || !Array.isArray(run.answers)) continue;
      const rows = run.answers.filter(answer => answer?.skipped !== true && typeof answer?.correct === "boolean");
      if (!rows.length && run.completed !== true && !Number.isFinite(Date.parse(run.startedAt))) continue;
      const correct = rows.filter(answer => answer.correct).length, key = run.mode + ":" + run.sessionId;
      const remote = sessions.get(key);
      const remoteTotal = count(remote?.correct_answers) + count(remote?.wrong_answers);
      if (remote && remoteTotal > rows.length) continue;
      if (remote && remoteTotal === rows.length && count(remote.correct_answers) !== correct) continue;
      const localId = "local:" + key;
      sessions.set(key, {
        id:localId, quiz_mode:run.mode, completed:run.completed === true || remote?.completed === true,
        correct_answers:correct, wrong_answers:rows.length-correct,
        viewed_questions:Math.max(rows.length,new Set(Array.isArray(run.viewedIds)?run.viewedIds:[]).size,count(remote?.viewed_questions)), duration_seconds:Math.max(count(run.durationSeconds),count(remote?.duration_seconds))
      });
      rows.forEach((answer,index) => answers.push({
        id:localId+":"+index, quiz_play_id:localId, quiz_mode:run.mode, question_id:answer.id,
        is_correct:answer.correct, was_skipped:false
      }));
    }
    return aggregate([...sessions.values()], answers);
  }

  async function read(client, userId) {
    if (!userId) return {stats:empty(), status:"ready"};
    let localRuns = [];
    try {
      const saved = window.KvizSpecialTracking?.read({userId});
      if (Array.isArray(saved)) localRuns = saved;
    } catch (_) {}
    let plays = [];
    try {
      plays = await fetchAll(() => client.from('quiz_plays')
        .select('id,session_id,quiz_mode,completed,correct_answers,wrong_answers,duration_seconds,viewed_questions')
        .eq('user_id', userId).in('quiz_mode', modes).order('id'));
    } catch (error) {
      if (!localRuns.length) throw error;
      return {stats:combine([], [], localRuns), status:"local"};
    }
    let answers = [];
    if (plays.length) {
      try {
        answers = await fetchAll(() => client.from('quiz_answers')
          .select('id,quiz_play_id,quiz_mode,question_id,is_correct,was_skipped')
          .eq('user_id', userId).in('quiz_mode', modes).order('answered_at').order('id'));
      } catch (_) {
        // Some deployments do not yet grant browser reads of answer rows.
        // Totals can still use the play summaries; no answer detail is guessed.
      }
    }
    return {stats:combine(plays, answers, localRuns), status:localRuns.length && !plays.length ? "local" : "ready"};
  }

    const SPECIAL_PROFILE_MODES = Object.freeze([
      {id:"pub_quiz", title:["Kompletni pub kvizovi","Full pub quizzes"], badge:"PUB", copy:["Tvoji odgovori iz samostalne i grupne igre.","Your answers from solo and group play."]},
      {id:"procjena", title:["Procjena","Estimation"], badge:"±5%", copy:["Tvoji odgovori na pitanja s brojčanom procjenom.","Your answers to numerical estimation questions."]},
      {id:"izbaci_uljeza", title:["Izbaci uljeza","Odd One Out"], badge:"1 / 5", copy:["Tvoji odgovori iz igre prepoznavanja uljeza.","Your answers from Odd One Out."]},
      {id:"zastave",title:["Zastave i grbovi","Flags and coats of arms"],badge:"195",copy:["Tvoji odgovori iz kviza Prepoznaj zastavu države.","Your answers from the country flag quiz."]}
    ]);
    function achievementGroups(profileSpecialStats, playerProgressText, makeAchievement) {
      const specs = {
        pub_quiz: [
          ["Prvi pub kviz","First Pub Quiz","Završi prvi kompletni pub kviz.","Finish your first full pub quiz.","finishedGames",1],
          ["Povratak za stol","Back at the Table","Završi 3 kompletna pub kviza.","Finish 3 full pub quizzes.","finishedGames",3],
          ["Pet večeri znanja","Five Quiz Nights","Završi 5 kompletnih pub kvizova.","Finish 5 full pub quizzes.","finishedGames",5],
          ["Pub znalac","Pub Expert","Skupi 50 točnih odgovora u pub kvizovima.","Collect 50 correct answers in pub quizzes.","totalCorrect",50],
          ["Stotka za stolom","A Hundred at the Table","Skupi 100 točnih odgovora u pub kvizovima.","Collect 100 correct answers in pub quizzes.","totalCorrect",100]
        ],
        procjena: [
          ["Prava mjera","Right on the Mark","Pogodi prvu procjenu.","Get your first estimate right.","totalCorrect",1],
          ["Dobro oko","Good Eye","Pogodi 10 procjena.","Get 10 estimates right.","totalCorrect",10],
          ["Osjećaj za brojke","A Feel for Numbers","Pokušaj odgovoriti na 25 pitanja u Procjeni.","Attempt 25 Estimation questions.","attempts",25],
          ["Pedeset pravih mjera","Fifty on the Mark","Pogodi 50 procjena.","Get 50 estimates right.","totalCorrect",50],
          ["Majstor procjene","Estimation Master","Pogodi 100 procjena.","Get 100 estimates right.","totalCorrect",100]
        ],
        zastave: [
          ["Prva zastava","First Flag","Prepoznaj prvu zastavu.","Identify your first flag.","totalCorrect",1],
          ["Putnik","Traveller","Prepoznaj 10 zastava.","Identify 10 flags.","totalCorrect",10],
          ["Svjetski putnik","Globetrotter","Prepoznaj 50 zastava.","Identify 50 flags.","totalCorrect",50],
          ["Zastavoljubac","Flag Enthusiast","Prepoznaj 100 zastava.","Identify 100 flags.","totalCorrect",100],
          ["Oko za zastave","Flag Expert","Odigraj svih 195 zastava.","Finish a game of 195 flags.","finishedGames",1]
        ],
        izbaci_uljeza: [
          ["Prvi uljez","First Odd One Out","Ispravno pronađi prvog uljeza.","Find your first odd one out.","totalCorrect",1],
          ["Oko za uljeze","Spot the Outsider","Ispravno pronađi 10 uljeza.","Find 10 odd ones out.","totalCorrect",10],
          ["Pažljiv promatrač","Keen Observer","Pokušaj odgovoriti na 25 pitanja u Izbaci uljeza.","Attempt 25 Odd One Out questions.","attempts",25],
          ["Pedeset otkrića","Fifty Discoveries","Ispravno pronađi 50 uljeza.","Find 50 odd ones out.","totalCorrect",50],
          ["Detektiv za uljeze","Odd One Out Detective","Ispravno pronađi 100 uljeza.","Find 100 odd ones out.","totalCorrect",100]
        ]
      };
      return SPECIAL_PROFILE_MODES.map(({id,title}) => {
        const stats = profileSpecialStats?.[id];
        const attempts = (stats?.totalCorrect || 0) + (stats?.totalWrong || 0);
        return {title:playerProgressText(...title), items:specs[id].map(
          ([hr,en,conditionHr,conditionEn,field,target],i) => ({
            ...makeAchievement(`${id}-${i+1}`,hr,en,conditionHr,conditionEn,(field === "attempts" ? attempts : stats?.[field]) || 0,target),
            pending: !stats
          })
        )};
      });
    }

    function renderStats(target, profileSpecialStats, profileSpecialStatus, playerProgressText) {
      if (!target) return;
      target.setAttribute("aria-busy", String(profileSpecialStatus === "loading"));
      const stat = (label, value, sub = "") => `<div class="player-mode-stat"><div class="player-mode-stat-label">${label}</div><div class="player-mode-stat-value">${value}</div>${sub ? `<div class="player-stat-sub">${sub}</div>` : ""}</div>`;
      const localNotice = profileSpecialStatus === "local" ? `<p class="player-section-copy">${playerProgressText("Prikazujem statistiku spremljenu na ovom uređaju.","Showing statistics saved on this device.")}</p>` : "";
      target.innerHTML = localNotice + SPECIAL_PROFILE_MODES.map(({id,title,badge,copy}) => {
        const data = profileSpecialStats?.[id];
        const accuracy = n => playerProgressText(`${n}% uspješnosti`,`${n}% accuracy`);
        const counters = data ? [
          stat(playerProgressText("Ukupni rezultat","Total score"), `${data.totalCorrect}/${data.totalCorrect + data.totalWrong}`, accuracy(data.totalCorrect + data.totalWrong ? Math.round(100 * data.totalCorrect / (data.totalCorrect + data.totalWrong)) : 0)),
          stat(playerProgressText("Najbolja partija","Best game"), `${data.bestScore}/${data.bestTotal}`, accuracy(data.bestPercent)),
          stat(playerProgressText("Pokrenuto partija","Games started"),data.gamesPlayed),
          ...(["pub_quiz","zastave"].includes(id) ? [stat(playerProgressText("Završeno kvizova","Quizzes finished"),data.finishedGames)] : []),
          stat(playerProgressText("Prikazano pitanja","Questions shown"),data.viewedQuestions),
          stat(playerProgressText("Najduži niz točnih","Longest correct streak"),data.longestStreak ?? "—")
        ].join("") : `<p class="player-section-copy" role="status">${profileSpecialStatus === "loading" ? playerProgressText("Učitavam statistiku…","Loading statistics…") : playerProgressText("Statistika trenutačno nije dostupna.","Statistics are currently unavailable.")}</p>`;
        return `<section class="player-mode-section" aria-labelledby="special-${id}-title"><div class="player-section-heading"><div><div class="player-section-title" id="special-${id}-title">${playerProgressText(...title)}</div><div class="player-section-copy">${playerProgressText(...copy)}</div></div><span class="player-section-chip">${badge}</span></div><div class="player-mode-stats">${counters}</div></section>`;
      }).join("");
    }

  window.KTGProfileSpecial = Object.freeze({modes, empty, aggregate, combine, read, achievementGroups, renderStats});
})();
