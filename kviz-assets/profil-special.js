(() => {
  'use strict';
  const modes = Object.freeze(['pub_quiz', 'procjena', 'izbaci_uljeza']);
  const blank = () => ({gamesPlayed:0, finishedGames:0, totalCorrect:0, totalWrong:0, bestScore:0, bestTotal:0, bestPercent:0, longestStreak:null, durationSeconds:0, discoveredQuestionIds:[]});
  const empty = () => Object.fromEntries(modes.map(mode => [mode, blank()]));
  const count = n => Math.max(0, Math.trunc(Number(n) || 0));

  function aggregate(plays, answers) {
    const totals = empty(), sessions = new Map(), ordered = new Map();
    for (const play of plays) {
      const mode = play.quiz_mode;
      if (!modes.includes(mode) || !play.id || sessions.has(String(play.id))) continue;
      const correct = count(play.correct_answers), wrong = count(play.wrong_answers), total = correct + wrong;
      if (!total && play.completed !== true) continue;
      const result = totals[mode], percent = total ? Math.round(100 * correct / total) : 0;
      result.gamesPlayed++;
      if (play.completed === true) result.finishedGames++;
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
      if (!rows.length && run.completed !== true) continue;
      const correct = rows.filter(answer => answer.correct).length, key = run.mode + ":" + run.sessionId;
      const remote = sessions.get(key);
      const remoteTotal = count(remote?.correct_answers) + count(remote?.wrong_answers);
      if (remote && remoteTotal > rows.length) continue;
      if (remote && remoteTotal === rows.length && count(remote.correct_answers) !== correct) continue;
      const localId = "local:" + key;
      sessions.set(key, {
        id:localId, quiz_mode:run.mode, completed:run.completed === true || remote?.completed === true,
        correct_answers:correct, wrong_answers:rows.length-correct, duration_seconds:Math.max(count(run.durationSeconds),count(remote?.duration_seconds))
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
        .select('id,session_id,quiz_mode,completed,correct_answers,wrong_answers,duration_seconds')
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

  window.KTGProfileSpecial = Object.freeze({modes, empty, aggregate, combine, read});
})();
