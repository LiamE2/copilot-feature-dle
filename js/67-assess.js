/* PLAIGROUND · "Test my knowledge": the engine (the screens are in js/98-view-assess.js, the questions in js/67-assess-bank.js, the setup in `assessment` in js/05-config.js).
   A Copilot proficiency and needs assessment of ten closed questions (nothing is typed, and nothing says whether an answer was right).
     1 your work     2 what you have tried (the everyday apps, or "I haven't used Copilot yet")     3 what has kept you from Copilot (if you have not used it), or what you have gone on to try
     (if you have tried several of the apps or your work is technical), or nothing     then what you want from it     then scenarios picked from the bank for you (five or six)
     and last how you see your own use (a further scenario instead, for someone who has not used Copilot).
   The scenarios are what makes it adaptive. The player's maturity (a score from 0 to 4) starts from what they have tried, and moves with every scenario like a rating: a good answer to a hard
   scenario moves it up a lot, a miss on an easy one moves it down a lot. Each next scenario is the best fit for the maturity so far, and for how technical the player is: a beginner is asked
   everyday practical scenarios (Copilot Chat, Outlook, Word, Teams, PowerPoint) and is never asked about agents; an advanced or technical player is asked about multi-step workflows, agents,
   extending Copilot and automation, and is never asked about summarising an email. The scenarios always include writing (prompting or refining), safe use (checking or knowing the limits),
   applying Copilot, and which Copilot feature fits a job (the "which feature" questions use the features of the library, the same ones the games teach), and never two of the same skill in a row.
   Everything is worked out again from the list of answers, so a half-finished check-in can go Back and carry on, and the same answers always give the same next question.
   What comes out is a learner profile (see profile): a maturity (and how far through it the player is), a training pathway with a second one to follow, where the player is strong and what is
   worth working on, and the features the "which feature" questions showed worth exploring. From it the game also makes the packs under "Made for you". Nothing is recorded in their stats
   or Feature Book. */
(function () {
  'use strict';
  const FD = (window.FD = window.FD || {});
  const { seeded, shuffle, clamp, uid } = FD.u;

  const cfg = () => FD.config.assessment;
  const bank = () => (Array.isArray(FD.assessBank) ? FD.assessBank : []);
  const byId = (list, id) => list.find((x) => x.id === id) || null;
  const MAX_AGE = 14 * 24 * 3600 * 1000;     /* a check-in left alone for two weeks is let go */
  const LETTERS = 'abcdefghijkl';            /* a scenario's options are a, b, c... in the order they are written in the bank */
  const GROUPS = ['write', 'safe', 'apply', 'match'];
  const TECH_COMPS = ['agents', 'extend', 'automation'];
  const r2 = (n) => Math.round(n * 100) / 100;
  const roleOf = (id) => byId(cfg().roles, id) || cfg().roles[0];
  const compOf = (id) => byId(cfg().comps, id);
  const groupOf = (comp) => (compOf(comp) || {}).group || 'apply';
  const idsOf = (group) => cfg().exp.filter((e) => e.group === group).map((e) => e.id);
  const levelOf = (th) => cfg().levelAt.filter((x) => th >= x).length;
  const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const ready = () => !!(FD.lib && FD.lib.ready && FD.scenarios && FD.scenarios.ready && FD.prompts && FD.prompts.ready);
  const bankMap = () => { const b = bank(); if (!bankMap.m || bankMap.n !== b.length) { bankMap.m = {}; b.forEach((q) => { bankMap.m[q.id] = q; }); bankMap.n = b.length; } return bankMap.m; };
  /* the name a "which feature" option shows: the library's own, so it can never drift from the Feature Book */
  const optName = (o) => (o.f && FD.lib && FD.lib.byId && FD.lib.byId[o.f] ? FD.lib.byId[o.f].name : o.t || o.f || '');

  /* where a maturity score sits: which of the maturities, and how far through it (0 to 1), and so how far along the whole bar (as a percentage) */
  function position(th) {
    const A = cfg(), lo = [0].concat(A.levelAt), hi = A.levelAt.concat([4]), i = levelOf(th), frac = clamp((th - lo[i]) / (hi[i] - lo[i]), 0, 1);
    return { index: i, frac: r2(frac), pct: Math.round(((i + frac) / A.levels.length) * 1000) / 10 };
  }

  /* ---------- who the player is ---------- */
  /* someone who ticked "I haven't used Copilot yet" has not used it */
  const isNever = (S) => S.exp.includes('none');
  const appsTried = (S) => S.exp.filter((id) => idsOf('everyday').includes(id)).length;
  /* whether to ask what else they have gone on to try: someone who has used several of the everyday apps, or whose work is technical (so nobody new to Copilot meets agents here) */
  const wantsMore = (S) => !isNever(S) && (appsTried(S) >= cfg().moreApps || roleOf(S.role).tech >= cfg().moreTech);
  /* the questions about the player, in the order they are asked (known once the apps are) */
  const headOf = (S) => ['role', 'exp'].concat(isNever(S) ? ['barriers'] : wantsMore(S) ? ['more'] : [], ['goals']);
  /* how many scenarios there are: what is left of the ten after the questions about the player, and the one about how they see their own use (which someone who has not used Copilot is not asked) */
  const scenariosFor = (S) => cfg().questions - headOf(S).length - (isNever(S) ? 0 : 1);
  /* where the scenarios start: a little for each everyday app they have tried, more for each thing beyond them (and more again for the technical ones, such as building their own agents or
     automations), and a little more for IT people and builders */
  function prior(S) {
    if (isNever(S)) return 0.2;
    const basic = idsOf('everyday'), further = idsOf('further');
    const nb = S.exp.filter((id) => basic.includes(id)).length, na = S.exp.filter((id) => further.includes(id)).length, tech = S.exp.reduce((n, id) => n + ((byId(cfg().exp, id) || {}).tech || 0), 0);
    return clamp(0.25 + 0.2 * Math.max(0, Math.min(nb, 7) - 1) + 0.3 * Math.min(na, 3) + Math.min(tech, 0.6) + (['it', 'maker'].includes(S.role) ? 0.2 : 0), 0, 3.4);
  }
  /* how technical they are, from 0 to 1: the job, the technical things they have tried and what they want to build */
  function techOf(S) {
    const bump = S.exp.reduce((n, id) => n + ((byId(cfg().exp, id) || {}).tech || 0), 0);
    return clamp(roleOf(S.role).tech + Math.min(bump, 0.45) + (S.goals.some((g) => g === 'agents' || g === 'extend') ? 0.2 : 0) + (S.goals.includes('secure') ? 0.05 : 0), 0, 1);
  }
  /* someone who has not used Copilot stays in the first maturity, however well the scenarios go: the top of that maturity. Everyone else can reach the top. */
  const capTheta = (S) => (isNever(S) ? cfg().levelAt[0] - 0.01 : 4);
  /* the goals worth offering: never ones about agents to someone just starting out, and never ones about the basics to someone who is past them */
  function goalsFor(S) {
    const th = prior(S), tech = techOf(Object.assign({}, S, { goals: [] }));
    return cfg().goals.filter((g) => (g.roles || []).includes(S.role) || ((g.min == null || th >= g.min) && (g.max == null || th <= g.max) && (g.tech == null || tech >= g.tech)));
  }

  /* ---------- the questions ---------- */
  /* what a question looks like: the wording, whether it is one choice or several, and the options (in the order they are written, before they are shuffled) */
  function spec(qid, S) {
    const A = cfg(), t = A.ask[qid], opt = (o) => ({ id: o.id, name: o.name, text: o.blurb || '', exclusive: !!o.exclusive });
    if (t) {
      const base = { kind: 'profile', q: t.q, hint: t.hint, sentences: ['barriers', 'goals', 'self'].includes(qid) };      /* whether the answers are sentences, not names */
      if (qid === 'role') return Object.assign(base, { type: 'single', opts: A.roles.map(opt) });
      if (qid === 'exp') return Object.assign(base, { type: 'multi', opts: A.exp.filter((e) => e.group !== 'further').map(opt) });
      if (qid === 'more') return Object.assign(base, { type: 'multi', opts: A.exp.filter((e) => e.group === 'further').map(opt).concat([Object.assign(opt(A.moreNone), { exclusive: true })]) });
      if (qid === 'barriers') return Object.assign(base, { type: 'multi', opts: A.barriers.map(opt) });
      if (qid === 'goals') return Object.assign(base, { type: 'multi', max: A.maxGoals, optional: true, opts: goalsFor(S).map(opt) });
      if (qid === 'self') return Object.assign(base, { type: 'single', opts: A.self.map(opt) });
    }
    const q = bankMap()[qid];
    if (!q) return null;
    const which = !!q.feat;
    return {
      kind: 'scenario', topic: which ? 'feature' : 'scenario', sentences: true, type: q.kind, q: q.q, comp: q.comp,
      hint: which ? 'Choose the feature that fits best (they\u2019re the ones you\u2019ll meet in the games).' : q.kind === 'multi' ? 'Choose all that apply.' : 'Choose the best answer.',
      opts: q.o.map((o, i) => ({ id: LETTERS[i], name: optName(o), text: '', exclusive: false }))
    };
  }
  /* '' when the choice is allowed, otherwise why not */
  function check(sp, ids) {
    if (!Array.isArray(ids) || new Set(ids).size !== ids.length) return 'bad';
    const offered = sp.opts.map((o) => o.id);
    if (ids.some((x) => !offered.includes(x))) return 'bad';
    if (sp.type === 'single') return ids.length === 1 ? '' : ids.length ? 'many' : 'none';
    if (!ids.length) return sp.optional ? '' : 'none';
    if (sp.max && ids.length > sp.max) return 'many';
    const only = sp.opts.filter((o) => o.exclusive).map((o) => o.id);
    return ids.length > 1 && ids.some((x) => only.includes(x)) ? 'exclusive' : '';
  }
  /* how well a scenario was answered, 0 to 1. A single choice is worth what its option is worth. With several, what is right earns marks and what is wrong takes half of them away
     in proportion, so ticking everything is worth half. */
  function score(q, ids) {
    const pick = ids.map((id) => LETTERS.indexOf(id)).filter((i) => i >= 0 && i < q.o.length);
    if (q.kind === 'single') return pick.length === 1 ? clamp(q.o[pick[0]].s, 0, 1) : 0;
    const good = q.o.filter((o) => o.ok).length, bad = q.o.length - good, hits = pick.filter((i) => q.o[i].ok).length, wrong = pick.length - hits;
    return clamp((good ? hits / good : 0) * (1 - 0.5 * (bad ? wrong / bad : 0)), 0, 1);
  }
  /* the best answer to a scenario (for tests and screenshots) */
  function best(qid) {
    const q = bankMap()[qid];
    if (!q) return [];
    if (q.kind === 'multi') return q.o.map((o, i) => (o.ok ? LETTERS[i] : null)).filter(Boolean);
    let b = 0; q.o.forEach((o, i) => { if (o.s > q.o[b].s) b = i; });
    return [LETTERS[b]];
  }

  /* ---------- picking the next scenario ---------- */
  /* whether a scenario is for this player: their maturity is within what it is asked at, they are technical enough for it, and it is not for another role */
  function eligible(q, S) {
    const lo = q.min != null ? q.min : q.lv - 1.8, hi = q.max != null ? q.max : q.lv + 1.6;
    if (S.theta < lo || S.theta > hi) return false;
    if (q.tech != null && S.tech < q.tech) return false;
    if (q.comp === 'apps' && S.tech >= 0.5 && S.theta >= 2) return false;       /* the everyday-apps scenarios are not for a technical player who has got this far */
    if (q.only && !((q.only.roles || []).includes(S.role) || (q.only.goals || []).some((g) => S.goals.includes(g)))) return false;
    return true;
  }
  function choose(S, run) {
    const A = cfg(), slot = S.log.length, total = scenariosFor(S), role = roleOf(S.role);
    const covered = new Set(S.log.map((x) => groupOf(x.comp))), missing = GROUPS.filter((g) => !covered.has(g)), left = total - slot;
    const wanted = new Set(S.goals.flatMap((g) => (byId(A.goals, g) || {}).comps || [])), prevComp = slot ? S.log[slot - 1].comp : '', rnd = seeded(run.id + ':s:' + slot);
    /* a technical player who has got past the everyday scenarios is asked at least one about agents, extending Copilot or automation, which is what tells an advanced player from a confident one */
    const isTechQ = (q) => TECH_COMPS.includes(q.comp), needTech = S.tech >= A.moreTech && S.theta >= 1.9 && !S.log.some((x) => TECH_COMPS.includes(x.comp));
    /* how good a fit a scenario is: close to the player's maturity (a little less keen on ones that are well below it), a skill not asked about yet, one they said they want, one for their job or apps */
    const worth = (q) => {
      const d = q.lv - S.theta, fit = 1 / (1 + 1.4 * Math.abs(d) * (d < 0 ? 1.25 : 1)), n = (S.comps[q.comp] || { n: 0 }).n;
      let w = fit * Math.pow(0.4, n);
      if (q.comp === prevComp) w *= 0.3;
      if (missing.includes(groupOf(q.comp))) w *= 1.5;
      if (needTech && isTechQ(q)) w *= 1.6;
      if (wanted.has(q.comp)) w *= 1.35;
      if (q.roles && q.roles.includes(S.role)) w *= 1.25;
      if (q.only && (q.only.roles || []).includes(S.role)) w *= 1.3;
      if (q.apps && q.apps.some((a) => role.apps.includes(a) || S.exp.includes(a))) w *= 1.2;
      if (S.prev.includes(q.id)) w *= 0.5;
      return w * (0.9 + 0.2 * rnd());
    };
    /* the first try keeps every rule, and if that finds nothing the rules are relaxed in turn (the groups, then the maturity window, then who it is for) so there is always a question.
       Among the questions that fit nearly as well as the best one (within a fifth of its worth) the pick is made at random, seeded by the check-in, so two people who answer the same way are
       not always given the same questions, and the same check-in always is. */
    const rnd2 = seeded(run.id + ':p:' + slot);
    /* the skills not asked about yet come first when there is only just room for them, and the question about agents (and so on) next, when there is room for that too */
    const forceGroups = missing.length >= left, forceTech = !forceGroups && needTech && missing.length + 1 >= left;
    for (let level = 0; level < 4; level++) {
      const cands = [];
      let top = -1;
      bank().forEach((q) => {
        if (S.asked.includes(q.id)) return;
        if (level < 3 && !((q.tech == null || S.tech >= q.tech) && (!q.only || (q.only.roles || []).includes(S.role) || (q.only.goals || []).some((g) => S.goals.includes(g))))) return;
        if (level < 2 && !eligible(q, S)) return;
        if (level < 1 && (forceGroups || forceTech) && !missing.includes(groupOf(q.comp)) && !(forceTech && isTechQ(q))) return;
        const w = worth(q);
        cands.push({ q, w }); if (w > top) top = w;
      });
      const near = cands.filter((c) => c.w >= top * 0.8);
      if (near.length) {
        let r = rnd2() * near.reduce((s, c) => s + c.w, 0), pick = near[near.length - 1];
        for (const c of near) { r -= c.w; if (r <= 0) { pick = c; break; } }
        return pick.q.id;
      }
    }
    return null;
  }
  /* which question comes at this point */
  function planNext(S, run) {
    const n = S.valid;
    if (n >= cfg().questions) return null;
    if (n === 0) return 'role';
    if (n === 1) return 'exp';
    const head = headOf(S);
    if (n < head.length) return head[n];
    if (n - head.length < scenariosFor(S)) return choose(S, run);
    return isNever(S) ? null : 'self';
  }
  /* take one answer in: the ones about the player fill in who they are, and a scenario moves the maturity and the tally for its skill */
  function apply(S, a, qid) {
    const sp = spec(qid, S), A = cfg();
    if (!sp) return false;
    if (a.u ? sp.kind !== 'scenario' : check(sp, a.v)) return false;
    const ids = a.v;
    if (qid === 'role') S.role = ids[0];
    else if (qid === 'exp') S.exp = ids.slice();
    else if (qid === 'more') S.exp = S.exp.concat(ids.filter((x) => x !== A.moreNone.id && !S.exp.includes(x)));
    else if (qid === 'barriers') S.barriers = ids.filter((x) => x !== 'nothing');
    else if (qid === 'goals') { S.goals = ids.slice(); S.tech = techOf(S); S.theta = prior(S); }
    else if (qid === 'self') S.self = ids[0];
    else {
      const q = bankMap()[qid], sc = a.u ? 0 : score(q, ids), expected = 1 / (1 + Math.exp(-1.2 * (S.theta - q.lv)));
      S.theta = clamp(S.theta + (a.u ? 0.5 : 0.8) * (sc - expected), 0, Math.min(4, capTheta(S) + 0.6));
      const e = S.comps[q.comp] || (S.comps[q.comp] = { n: 0, s: 0 });
      e.n++; e.s += sc;
      S.asked.push(q.id); S.log.push({ id: q.id, comp: q.comp, sc, u: a.u ? 1 : 0, lv: q.lv });
      /* a feature that fits a job and was not matched to it is worth exploring */
      if (q.feat && (a.u || sc < 0.75) && !S.feats.includes(q.feat)) S.feats.push(q.feat);
    }
    return true;
  }
  /* the state after the answers so far, keeping only the answers that are still the ones that would be asked */
  function fold(run) {
    const S = { role: '', exp: [], barriers: [], goals: [], self: '', theta: 0, tech: roleOf('').tech, comps: {}, asked: [], log: [], feats: [], valid: 0, prev: run.prev || [] };
    for (const a of run.ans) {
      const qid = planNext(S, run);
      if (!qid || a.id !== qid || !apply(S, a, qid)) break;
      S.valid++;
    }
    return S;
  }

  /* ---------- the check-in ---------- */
  /* prev: the questions an earlier check-in asked, so a retake leans towards different ones */
  function start(prev) {
    return { v: 3, id: uid('a_'), at: Date.now(), ans: [], cur: null, pre: null, prev: (Array.isArray(prev) ? prev : []).filter((x) => typeof x === 'string').slice(0, 40) };
  }
  const idOk = (x) => typeof x === 'string' && /^[a-z0-9-]{1,40}$/.test(x);
  const samePerm = (a, b) => Array.isArray(a) && a.length === b.length && b.every((x) => a.includes(x));
  /* read a saved check-in back, only if it is whole and makes sense (one saved by an earlier version of the check-in is let go) */
  function readRun(p) {
    const d = p && p.active && p.active.assess;
    if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
    const drop = () => { delete p.active.assess; return null; };
    if (d.v !== 3 || !/^[\w-]{1,30}$/.test(String(d.id)) || !(Date.now() - (+d.at || 0) < MAX_AGE)) return drop();
    const optOk = (o) => typeof o === 'string' && /^[a-z0-9]{1,12}$/.test(o);
    const run = { v: 3, id: String(d.id), at: +d.at, ans: [], cur: null, pre: null, prev: (Array.isArray(d.prev) ? d.prev : []).filter(idOk).slice(0, 40) };
    (Array.isArray(d.ans) ? d.ans : []).slice(0, cfg().questions).forEach((x) => {
      if (x && typeof x === 'object' && idOk(x.id) && Array.isArray(x.v) && x.v.length <= 12 && x.v.every(optOk)) run.ans.push({ id: x.id, v: x.v.slice(), u: x.u ? 1 : 0 });
    });
    const c = d.cur;
    if (c && typeof c === 'object' && idOk(c.id) && Array.isArray(c.order) && c.order.length <= 14 && c.order.every(optOk)) run.cur = { id: c.id, order: c.order.slice() };
    const q = d.pre;
    if (q && typeof q === 'object' && idOk(q.id) && Array.isArray(q.v) && q.v.length <= 12 && q.v.every(optOk)) run.pre = { id: q.id, v: q.v.slice(), u: q.u ? 1 : 0 };
    question(run);
    return run;
  }
  /* the question to ask now (the very same one, in the same order, if one is already waiting), or null when the check-in is over */
  function question(run) {
    const S = fold(run);
    if (run.ans.length > S.valid) run.ans.length = S.valid;
    const qid = planNext(S, run);
    if (!qid) { run.cur = null; return null; }
    const sp = spec(qid, S), ids = sp.opts.map((o) => o.id);
    if (!run.cur || run.cur.id !== qid || !samePerm(run.cur.order, ids)) run.cur = { id: qid, order: sp.kind === 'scenario' ? shuffle(ids, seeded(run.id + ':o:' + qid)) : ids };
    const byOpt = {}; sp.opts.forEach((o) => { byOpt[o.id] = o; });
    if (run.pre && run.pre.id !== qid) run.pre = null;
    return Object.assign({}, sp, { id: qid, n: S.valid + 1, total: cfg().questions, opts: run.cur.order.map((id) => byOpt[id]), pre: run.pre });
  }
  /* ids: the options chosen (their ids). unsure: "I'm not sure", for a scenario. Returns { ok: true } or { error } ('none': nothing chosen, 'many', 'exclusive', 'bad'). */
  function answer(run, ids, unsure) {
    const d = question(run);
    if (!d) return { error: 'done' };
    const a = { id: d.id, v: unsure ? [] : (Array.isArray(ids) ? ids.map(String) : []), u: unsure ? 1 : 0 };
    if (unsure && d.kind !== 'scenario') return { error: 'bad' };
    const err = unsure ? '' : check(d, a.v);
    if (err) return { error: err };
    run.ans.push(a); run.cur = null; run.pre = null;
    return { ok: true };
  }
  /* take the last answer back (it is shown again with what was chosen) */
  function back(run) {
    question(run);
    if (!run.ans.length) return false;
    const last = run.ans.pop();
    run.pre = { id: last.id, v: last.v.slice(), u: last.u }; run.cur = null;
    return true;
  }
  const finished = (run) => { const S = fold(run); return planNext(S, run) === null; };
  /* the answered questions so far, and what is being asked (for "n of 10 done") */
  const answered = (run) => fold(run).valid;
  /* what the check-in learned (this is what FD.store.recordAssessment keeps). The maturity moves a little towards how the player sees their own use. */
  function result(run) {
    const S = fold(run), A = cfg(), self = byId(A.self, S.self), comps = {};
    Object.keys(S.comps).forEach((k) => { comps[k] = { n: S.comps[k].n, s: r2(S.comps[k].s) }; });
    return { v: 3, role: S.role, exp: S.exp.slice(), barriers: S.barriers.slice(), goals: S.goals.slice(), self: S.self, theta: r2(clamp(S.theta + (self ? A.selfWeight * (self.level - S.theta) : 0), 0, capTheta(S))), comps, asked: S.asked.slice(), feats: S.feats.slice(0, 8), prev: null, at: Date.now() };
  }

  /* ---------- the learner profile ---------- */
  /* the training pathway for a maturity: each maturity has its own (Getting started: Copilot fundamentals, Exploring: Microsoft 365 productivity, and so on), however far through it the player is. The next one is the pathway of the maturity after it (none at the top). */
  const pathOf = (index) => { const lv = cfg().levels[index]; return lv ? cfg().pathways.find((p) => p.level === lv.id) || null : null; };
  /* the two or three lines on why this pathway: what it is about, why it suits where the player is, and the one thing from their answers that points at it most (what they asked for, what has
     held them back, how few apps they have tried, or where their answers showed room to grow or strength) */
  function why(pw, a, comps) {
    const A = cfg(), nApps = a.exp.filter((id) => idsOf('everyday').includes(id)).length;
    const want = a.goals.map((g) => byId(A.goals, g)).filter((g) => g && g.paths.includes(pw.id))[0];
    const own = { fundamentals: ['limits', 'checking'], m365: ['apps', 'features'], prompting: ['prompting', 'refining', 'workflows'], advanced: ['choosing', 'workflows', 'coaching', 'features'], agents: ['agents', 'extend', 'automation'] }[pw.id] || [];
    const asked = comps.filter((c) => own.includes(c.id) && c.n > 0), low = asked.filter((c) => c.pct < 0.6), high = asked.filter((c) => c.pct >= 0.75);
    let more = '';
    if (want) more = `You told me you want to ${lowerFirst(want.name)}.`;
    else if (pw.id === 'fundamentals' && a.barriers.includes('trust')) more = 'You said you\u2019re not sure it\u2019s safe with work information, so safe use is part of it.';
    else if (pw.id === 'fundamentals' && a.barriers.includes('where')) more = 'You said you\u2019re not sure where to start, so this starts at the beginning.';
    else if (pw.id === 'm365' && nApps < 4) more = nApps ? `You\u2019ve tried ${nApps} of the 7 everyday Copilot experiences so far, so there is a lot to explore.` : 'You haven\u2019t tried Copilot in the everyday apps yet.';
    else if (low.length) more = `Your answers show room to grow in ${low.slice(0, 2).map((c) => c.short).join(' and ')}.`;
    else if (high.length && (pw.id === 'advanced' || pw.id === 'agents')) more = `Your answers on ${high.slice(0, 2).map((c) => c.short).join(' and ')} were strong, so this is a natural next step.`;
    return [pw.lead, pw.fit].concat(more ? [more] : []);
  }
  /* everything the learner profile says about the player, worked out from what was kept */
  function profile(a) {
    const A = cfg(), never = isNever(a), index = never ? 0 : levelOf(a.theta), tech = techOf(a);
    const comps = A.comps.map((c) => { const e = a.comps[c.id]; return Object.assign({}, c, { n: e ? e.n : 0, pct: e && e.n ? e.s / e.n : null }); });
    const asked = comps.filter((c) => c.n > 0);
    const strong = asked.filter((c) => c.pct >= 0.75).sort((x, y) => y.pct - x.pct || y.n - x.n).slice(0, 3);
    const grow = asked.filter((c) => c.pct < 0.6).sort((x, y) => x.pct - y.pct || y.n - x.n).slice(0, 3);
    /* the training pathway is the one for the player's maturity, and the next is the one for the maturity after it (nobody has one after the highest) */
    const primary = pathOf(index), next = pathOf(index + 1);
    const where = position(a.theta);
    if (never) where.index = 0;
    /* where the check-in before this one put them (just that one): shown as a marker on the maturity bar */
    const last = a.prev ? Object.assign({ theta: a.prev.theta, at: a.prev.at, level: A.levels[levelOf(a.prev.theta)] }, position(a.prev.theta)) : null;
    return {
      theta: a.theta, tech, never, level: Object.assign({ index }, A.levels[index]), where, last, role: roleOf(a.role),
      experiences: a.exp.filter((id) => id !== 'none').map((id) => byId(A.exp, id)).filter(Boolean), barriers: a.barriers.map((id) => byId(A.barriers, id)).filter(Boolean),
      goals: a.goals.map((id) => byId(A.goals, id)).filter(Boolean), self: byId(A.self, a.self),
      features: (a.feats || []).map((id) => (FD.lib && FD.lib.byId ? FD.lib.byId[id] : null)).filter(Boolean),
      comps, strong, grow, path: { primary, next, why: why(primary, a, comps) }
    };
  }

  /* ---------- the packs made for the player ---------- */
  /* Each pack is a set of puzzles chosen by a score for every feature: how much its category matters for the player's role, whether it is one of their goals, how much it matters on the
     pathway the pack is for, whether it helps with a skill the check-in found room to grow in, and how close its difficulty is to the maturity the pack is aimed at. Features already used
     by an earlier pack are scored down so the packs do not repeat one another. A little seeded noise breaks ties, so the same check-in always makes the same packs but two people with the
     same answers are not given identical ones. The features the "which feature" questions showed worth exploring lead the "Close the gaps" pack.
     Then the puzzles of a pack are shuffled (see arrange). */
  const DIFF = { Easy: 0, Medium: 1, Hard: 2, Expert: 3 };
  const diffOf = (f) => (f && DIFF[f.difficulty] != null ? DIFF[f.difficulty] : 1);
  const weightOf = (role, cat) => (role.weights && role.weights[cat] != null ? role.weights[cat] : 0.2);
  function packs(a) {
    if (!a || !ready()) return [];
    const A = cfg(), lib = FD.lib, M = FD.scenarios, P = FD.prompts, role = roleOf(a.role), pf = profile(a), used = new Set();
    const gc = new Set(a.goals.flatMap((g) => (byId(A.goals, g) || { cats: [] }).cats)), mat = pf.theta * 0.75;        /* the maturity on the difficulty scale of the features, 0 to 3 */
    const noise = (tag, id) => seeded('mfy|' + a.at + '|' + tag + '|' + id)();
    /* the categories that help with the skills that need work */
    const lacking = pf.grow.slice(0, 2), gapW = {};
    lacking.forEach((c) => Object.keys(c.cats).forEach((cat) => { gapW[cat] = Math.max(gapW[cat] || 0, c.cats[cat]); }));
    const rank = (tag, aim, w, where, pw) => lib.features.filter(where || (() => true)).map((f) => ({
      f, s: w.role * weightOf(role, f.category) + w.goal * (gc.has(f.category) ? 1 : 0) + w.path * (pw && pw.cats[f.category] || 0) + w.gap * (gapW[f.category] || 0) - w.fit * Math.abs(diffOf(f) - aim) + 0.3 * noise(tag, f.id) - (used.has(f.id) ? 0.9 : 0)
    })).sort((x, y) => y.s - x.s || (x.f.id < y.f.id ? -1 : 1)).map((x) => x.f);
    /* the best few, no more than `per` from any one category */
    const top = (list, n, per) => { const out = [], c = {}; list.forEach((f) => { if (out.length < n && (c[f.category] || 0) < per) { out.push(f); c[f.category] = (c[f.category] || 0) + 1; } }); return out; };
    const matchFor = (f, tag) => { const own = M.scenarios.filter((x) => x.feature === f.id).sort((x, y) => noise(tag, x.id) - noise(tag, y.id)); return own[0] ? { key: 'match:' + own[0].id, kind: 'match', id: own[0].id, feature: f.id } : null; };
    const promptsFor = (list, n, tag) => { const out = []; list.forEach((f) => { if (out.length < n) { const own = P.scenarios.filter((x) => x.feature === f.id).sort((x, y) => noise(tag, x.id) - noise(tag, y.id)); if (own[0]) out.push({ key: 'prompt:' + own[0].id, kind: 'prompt', id: own[0].id, feature: f.id }); } });
      return out; };
    /* Shuffle a pack's puzzles, at random but the same every time for the same check-in. Two rules keep it sensible: a question about a feature comes after that feature's Feature Hunt
       puzzle (so its name never gives the puzzle away), and two puzzles about the same feature are never back to back (a feature with a lot still to place is a little more likely to be
       picked, so nothing is left bunched up at the end), nor are there three of the same game mode in a row, if it can be helped. */
    const arrange = (items, tag) => {
      const rnd = seeded('mfy|' + a.at + '|order|' + tag), featOf = (it) => (it.kind === 'feature' ? it.id : it.feature), left = {};
      items.forEach((it) => { const k = featOf(it); if (k) left[k] = (left[k] || 0) + 1; });
      const pool = shuffle(items.slice(), rnd), out = [], placed = new Set();
      while (pool.length) {
        const last = out[out.length - 1], last2 = out[out.length - 2];
        const open = pool.filter((it) => it.kind === 'feature' || !it.feature || placed.has(it.feature));
        let fit = open.filter((it) => !last || !featOf(it) || featOf(it) !== featOf(last));
        if (!fit.length) fit = open;
        const weights = fit.map((it) => { const k = featOf(it); let w = 1 + Math.pow(k ? left[k] || 1 : 1, 2); if (last && last2 && last.kind === last2.kind && it.kind === last.kind) w *= 0.25; return w; });
        let r = rnd() * weights.reduce((s, x) => s + x, 0), pick = fit[fit.length - 1];
        for (let i = 0; i < fit.length; i++) { r -= weights[i]; if (r <= 0) { pick = fit[i]; break; } }
        out.push(pick); pool.splice(pool.indexOf(pick), 1);
        const k = featOf(pick); if (k) left[k] = (left[k] || 1) - 1;
        if (pick.kind === 'feature') placed.add(pick.id);
      }
      return out;
    };
    /* a pack's puzzles: each feature's Feature Hunt puzzle and its Scenario Match question, and prompt questions, all shuffled */
    const lay = (features, prompts, tag) => {
      const items = [];
      features.forEach((f) => { items.push({ key: f.id, kind: 'feature', id: f.id }); const m = matchFor(f, 'm' + items.length); if (m) items.push(m); });
      prompts.forEach((it) => items.push(it));
      const have = new Set(features.map((f) => f.id));
      return arrange(items.map((it) => (it.kind === 'feature' ? it : Object.assign({}, it, { feature: have.has(it.feature) ? it.feature : '' }))), tag);
    };
    const out = [];
    const add = (pk, features) => { if (pk.items.length >= 4) { features.forEach((f) => used.add(f.id)); out.push(Object.assign({ ordered: true }, pk)); } };
    const names = (list) => (list.length <= 1 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]);
    const pathPack = (id, pw, intro) => {
      const aim = clamp(mat + pw.aim * 0.75, 0, 3), f = top(rank(id, aim, { role: 0.4, goal: 0.4, path: 1.3, gap: 0.3, fit: 1.2 }, null, pw), 4, 2);
      add({ id, name: pw.name, blurb: `${intro} ${pw.blurb}`, color: pw.colour, icon: pw.icon, items: lay(f, promptsFor(rank(id + '-p', aim, { role: 0.4, goal: 0.3, path: 1, gap: 0.2, fit: 1.1 }, null, pw), pw.id === 'prompting' ? 4 : 2, id + 'p'), id) }, f);
    };

    /* 1 and 2. the main training pathway, then the one to follow it */
    pathPack('mfy-start', pf.path.primary, 'Your main pathway.');
    if (pf.path.next) pathPack('mfy-next', pf.path.next, 'Your next pathway.');

    /* 3. the features the check-in showed worth exploring and the skills it found room to grow in, or harder features when there was neither */
    const missed = pf.features.slice(0, 3);
    if (lacking.length || missed.length) {
      const f3 = missed.concat(top(rank('gaps', clamp(mat - 0.1, 0, 3), { role: 0.4, goal: 0.3, path: 0, gap: 1.4, fit: 1.1 }, (f) => !missed.includes(f) && (!lacking.length || Object.keys(gapW).includes(f.category))), 5 - missed.length, 3));
      const lead = missed.length ? `Starts with ${names(missed.map((f) => f.name))}, which fit${missed.length === 1 ? 's' : ''} jobs in your check-in.` : '';
      const aimed = lacking.length ? `Aimed at ${names(lacking.map((c) => c.short))}, where the check-in showed room to grow.` : '';
      add({ id: 'mfy-gaps', name: 'Close the gaps', blurb: [lead, aimed].filter(Boolean).join(' '), color: 'orange', icon: 'target', items: lay(f3, [], 'mfy-gaps') }, f3);
    } else {
      const f3 = top(rank('stretch', clamp(mat + 0.8, 0, 3), { role: 0.6, goal: 0.6, path: 0, gap: 0, fit: 1 }), 5, 2);
      add({ id: 'mfy-gaps', name: 'Stretch yourself', blurb: 'Your answers were strong, so here are harder features to push you further.', color: 'orange', icon: 'bolt', items: lay(f3, [], 'mfy-gaps') }, f3);
    }

    /* 4. the features that matter most in the player's job and goals */
    const f4 = top(rank('role', clamp(mat, 0, 3), { role: 1.2, goal: 0.7, path: 0, gap: 0.2, fit: 0.9 }), 5, 3);
    add({ id: 'mfy-role', name: role.pack, blurb: `The features that matter most for ${role.focus}${a.goals.length ? ', with your goals in mind' : ''}, matched to your maturity.`, color: 'purple', icon: 'user', items: lay(f4, [], 'mfy-role') }, f4);
    return out;
  }

  FD.assess = { start, readRun, question, answer, back, finished, answered, result, profile, packs, levelOf, position, isNever, ready, score, best, MAX_AGE, internals: { fold, planNext, spec, eligible, prior, techOf, goalsFor, pathOf, check, scenariosFor, headOf, wantsMore } };
})();
