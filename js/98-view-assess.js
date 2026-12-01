/* PLAIGROUND · "Test my knowledge": the screens (the engine is js/67-assess.js, the questions are in js/67-assess-bank.js).
   An intro, ten closed questions (one choice or several, nothing typed: the ones about the player, scenarios that follow their answers, and one about how they see their own use) and the
   learner profile, which lives on the Your profile page (js/98-view-profile.js): current maturity (and how far through it they are), the training pathway to follow, where they are strong
   and what is worth working on, the features worth exploring and the packs made for them. Nothing is said about right or wrong while they answer, and nothing is recorded in the stats
   or the Feature Book. Finishing it earns XP once a month, and a popup offers it on the first weekday of each month (it can be put off without any penalty).
   A question with one answer moves on as soon as an answer is picked with the mouse or a finger (Back brings it back); with the keyboard, Enter or the Next button moves on.
   A check-in that is left part-way is saved, and waits to be picked up again. */
(function () {
  'use strict';
  const FD = (window.FD = window.FD || {});
  const { html, flat, $, announce, attrs } = FD.u;
  const ui = FD.ui;

  const A = () => FD.config.assessment, E = () => FD.assess;
  const GROUP_COLOR = { write: 'purple', safe: 'green', apply: 'blue', match: 'orange' };
  const dateText = (at) => new Date(at).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
  const catColor = (name) => { const c = FD.lib && FD.lib.categories ? FD.lib.categories.find((x) => x.name === name) : null; return c && c.color ? c.color : 'blue'; };

  /* ---------- the learner profile (the Your profile page shows it) ---------- */
  const chips = (list, empty, color) => (list.length ? html`<ul class="kt-chips">${list.map((c) => html`<li><span class="chip c-${color || GROUP_COLOR[c.group] || 'blue'}"><span class="dot" aria-hidden="true"></span>${c.name}</span></li>`)}</ul>` : html`<p class="muted">${empty}</p>`);
  const through = (index, frac, top) => (index >= top ? 'the highest stage' : frac < 0.2 ? 'just getting into this stage' : frac < 0.45 ? 'a little way through this stage' : frac < 0.6 ? 'about halfway through this stage' : frac < 0.85 ? 'most of the way through this stage' : 'nearly at the next stage');
  const pathFor = (level) => A().pathways.find((p) => p.level === level.id) || A().pathways[0];
  /* The maturity bar: a segment for each maturity, filled as far as the player is through it (so they can be part-way), and a ring where the last check-in put them (just the last one).
     Each maturity has its own training pathway, named in bold above the maturity, so the two are one thing: the stage you are at is the pathway you follow. */
  function meter(pf) {
    const levels = A().levels, w = pf.where, last = pf.last, top = levels.length - 1;
    const seg = (l, i) => {
      const fill = i < w.index ? 1 : i === w.index ? w.frac : 0;
      const mark = last && last.index === i ? html`<span class="kt-mark" style="--m:${last.frac}"></span>` : '';
      return html`<li class="${fill >= 1 ? 'is-full' : fill > 0 ? 'is-part' : ''}${i === w.index ? ' is-here' : ''}"><span class="kt-seg"><i style="--fill:${Math.round(fill * 100)}%"></i>${mark}</span><span class="kt-seg-name">${pathFor(l).name}</span><span class="kt-seg-path">${l.name}</span></li>`;
    };
    const say = `Maturity: ${pf.level.name}, ${through(w.index, w.frac, top)}. Training pathway: ${pf.path.primary.name}.${last ? ` Your last check-in, on ${dateText(last.at)}, put you at ${last.level.name}.` : ''}`;
    return html`<div class="kt-meter-wrap" role="img" aria-label="${say}"><ol class="kt-meter" aria-hidden="true">${levels.map(seg)}</ol></div>
      ${last ? html`<p class="kt-last"><span class="kt-last-mark" aria-hidden="true"></span><span>Your last check-in, on ${dateText(last.at)}, put you at <strong>${last.level.name}</strong>.</span></p>` : ''}`;
  }
  /* a section that opens and closes (a plain details element), so the page can be short and say more when it is asked to */
  const more = (id, icon, title, count, body) => html`<details class="kt-more" id="${id}"><summary>${FD.icon(icon, { size: 20 })}<span class="kt-more-t">${title}</span>${count != null ? html`<span class="kt-count">${count}</span>` : ''}${FD.icon('chevdown', { size: 18, cls: 'kt-more-caret' })}</summary><div class="kt-more-body">${body}</div></details>`;
  /* the whole learning profile as a section of the Your profile page. out: what finishing the check-in just returned (to say thanks), or nothing. */
  function learner(out) {
    const S = FD.store, p = S.profile(), a = p.assessment;
    if (!a) return cta();
    const pf = E().profile(a), made = FD.packs && FD.packs.mineOpen ? FD.packs.mineOpen() : [], pw = pf.path.primary;
    return html`<section class="kt-profile" aria-labelledby="lp-h" id="lp">
      <header class="kt-head">
        ${out ? html`<span class="kt-pip" aria-hidden="true">${FD.pip('cheer', { size: 72 })}</span>` : ''}
        <div class="kt-head-text">${out ? html`<p class="eyebrow">All done</p>` : ''}<h2 id="lp-h" tabindex="-1">${out ? 'Thanks! Your check-in is done' : 'Your Copilot learning profile'}</h2>
          <p class="muted">Based on your check-in on ${dateText(a.at)}.</p></div>
        <div class="kt-head-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="kt-retake">${FD.icon('refresh', { size: 16 })}Take the check-in again</button>${made.length ? html`<a class="btn btn-ghost btn-sm" href="#/packs">${FD.icon('package', { size: 16 })}My packs</a>` : ''}</div>
      </header>
      ${out && out.xp ? html`<p class="note c-green kt-note">${FD.icon('star', { size: 18 })}<span><strong>+${out.xp} XP</strong> for finishing your check-in.</span></p>` : out ? html`<p class="note c-blue kt-note">${FD.icon('refresh', { size: 18 })}<span>Your packs are remade from your new answers (a retake earns no more XP this month).</span></p>` : ''}
      <section class="card kt-card kt-level c-${pw.colour}" aria-labelledby="kt-lv">
        <p class="eyebrow">Your level and training pathway</p>
        <h3 id="kt-lv" class="kt-lv-h">${pf.level.name}</h3>
        ${meter(pf)}
        <p class="kt-text">${pf.level.text}</p>
        ${more('kt-why', 'bulb', 'About this pathway', null, html`<p>${pw.blurb}</p><ul class="kt-why">${pf.path.why.map((s) => html`<li>${FD.icon('check', { size: 18 })}<span>${s}</span></li>`)}</ul>`)}
      </section>
      <section class="card kt-card kt-detail" aria-label="More about your check-in">
        ${more('kt-strong', 'check', 'Where you\u2019re strong', pf.strong.length, chips(pf.strong, 'No standouts yet: your answers were mixed.'))}
        ${more('kt-grow', 'sparkle', 'Worth working on', pf.grow.length, chips(pf.grow, 'Nothing held you back. You answered everything well.'))}
        ${pf.features.length ? more('kt-feat', 'book', 'Features worth exploring', pf.features.length, html`<p class="muted">These Copilot features fit jobs from your check-in. Open one in the Feature Book, or play them in your Close the gaps pack.</p>
          <ul class="kt-chips">${pf.features.map((f) => html`<li><a class="chip c-${catColor(f.category)}" href="#/book/${f.id}"><span class="dot" aria-hidden="true"></span>${f.name}</a></li>`)}</ul>`) : ''}
      </section>
    </section>`;
  }  /* no check-in yet (or one waiting to be finished): an invitation to take it */
  function cta() {
    const S = FD.store, run = E().readRun(S.profile()), xpDue = S.checkinXpDue(), xp = A().xp;
    return html`<section class="kt-profile" aria-labelledby="lp-h" id="lp"><section class="card kt-card kt-cta">
      <h2 id="lp-h" tabindex="-1">Your Copilot learning profile</h2>
      <p>Answer ${A().questions} quick questions about how you use Copilot and what you want from it. I\u2019ll show where you are, the training pathway that suits you, and make packs that fit you.${xpDue ? html` It earns <strong>${xp} XP</strong>.` : ''}</p>
      <div class="btn-row"><a class="btn btn-primary btn-lg" href="#/knowledge">${run && run.ans.length ? 'Carry on with my check-in' : 'Test my knowledge'}</a></div>
    </section></section>`;
  }
  ui.actions['kt-retake'] = async () => {
    if (!(await ui.confirm('Check in again?', 'Your packs will be made again from your new answers, and your progress in them starts over. It earns XP once a month.', 'Check in again'))) return;
    ui.go('/knowledge?start=1');
  };

  /* what finishing the check-in last returned, until the profile page has said thanks for it */
  const ui2 = (FD.assessUI = { learner, done: null, takeDone() { const d = this.done; this.done = null; return d; } });

  /* ---------- the monthly popup: asked on the first weekday the game is opened in a new month; putting it off costs nothing ---------- */
  ui2.monthly = () => {
    const S = FD.store, a = S.profile().assessment, xpDue = S.checkinXpDue(), xp = A().xp;
    return ui.dialog({
      title: 'Time for your monthly check-in', cls: 'dlg-wide dlg-checkin',
      body: html`<div class="welcome"><div class="welcome-art">${FD.pip('hello', { size: 110 })}</div>
        <div class="welcome-intro"><p class="welcome-lede">It\u2019s a new month, so it\u2019s a good time to see how your Copilot skills are growing. It takes about five minutes${xpDue ? html` and earns <strong>${xp} XP</strong>` : ''}.</p>
          ${a ? html`<p>Last time you were at <strong>${E().profile(a).level.name}</strong>.</p>` : ''}
          <p class="muted small">Not now? That\u2019s fine. You can take it any time from your profile page, and I\u2019ll ask again next month.</p></div></div>`,
      actions: [{ id: 'later', label: 'Not this month' }, { id: 'start', label: 'Start check-in', cls: 'btn-primary' }],
      onClose: (v) => {
        S.checkinHandled(); ui.pipRefresh();
        if (v === 'start') ui.go('/knowledge?monthly=1');
        else ui.toast('No problem. You can take the check-in any time from your profile page.', { icon: 'info', ms: 5200 });
      }
    });
  };

  FD.views.knowledge = {
    title: 'Test my knowledge',
    render(main, ctx) {
      const S = FD.store, E2 = E();
      const profile = () => S.profile();
      let run = E2.readRun(profile());

      const head = (title, lede, eyebrow) => html`<header class="hub-head"><p class="eyebrow">${eyebrow || 'Made for you'}</p><h1>${title}</h1>${lede ? html`<p class="lede">${lede}</p>` : ''}</header>`;
      const shell = (inner) => html`<div class="container hub kt">${inner}</div>`;
      const put = (inner, focus) => {
        main.innerHTML = flat(shell(inner));
        ui.scrollTop();
        const el = $(focus || 'h1', main); if (el) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
      };
      const tracker = (n) => ui.roundTracker({ noun: 'Question', n, total: A().questions });

      /* ---------- the intro, and picking up where you left off ---------- */
      function intro() {
        const a = profile().assessment, xpDue = S.checkinXpDue();
        put(html`${head('Test my knowledge', `Answer ${A().questions} quick questions about how you use Copilot and what you want from it. I\u2019ll build your learning profile and make packs that fit you. It takes about five minutes.`)}
          <section class="card kt-card" aria-labelledby="kt-how">
            <h2 id="kt-how">How it works</h2>
            <ul class="kt-list">
              <li>${FD.icon('user', { size: 22 })}<span><strong>Questions about you.</strong> Your work, what you\u2019ve tried and what you want from it. Just pick your answers, there\u2019s nothing to type.</span></li>
              <li>${FD.icon('target', { size: 22 })}<span><strong>Scenarios that follow your answers.</strong> New to Copilot? You\u2019ll get everyday scenarios in Copilot Chat, Outlook, Word and Teams. Further along? You\u2019ll get workflows, agents and automation. You won\u2019t be asked about things well ahead of you, or far behind.</span></li>
              <li>${FD.icon('book', { size: 22 })}<span><strong>Which feature fits the job?</strong> Some questions ask which Copilot feature you\u2019d use for a task. They\u2019re the same features you\u2019ll meet in Feature Hunt, Scenario Match and Prompt Pick, so the ones you miss lead your packs.</span></li>
              <li>${FD.icon('check', { size: 22 })}<span><strong>No score and no pressure.</strong> Not sure? Choose \u201CI\u2019m not sure\u201D. You won\u2019t be told what was right or wrong along the way.</span></li>
              <li>${FD.icon('package', { size: 22 })}<span><strong>Your learning profile and packs.</strong> You\u2019ll see your current maturity and the training pathway that suits you on your profile page, and packs made for you appear under Made for you in Packs. Nothing is added to your stats or Feature Book. ${xpDue ? html`Finish it for <strong>${A().xp} XP</strong>. It\u2019s worth that once a month.` : 'You\u2019ve had this month\u2019s XP already, so another check-in earns no more until next month.'}</span></li>
            </ul>
            <div class="btn-row"><button class="btn btn-primary btn-lg" type="button" data-action="kt-start" id="kt-go">${a ? 'Start again' : 'Start'}</button><a class="btn btn-ghost btn-lg" href="${a ? '#/profile' : '#/'}">${a ? 'Back to my profile' : 'Not now'}</a></div>
          </section>`);
      }
      function resume() {
        put(html`${head('Pick up where you left off?', `You\u2019re part-way through your check-in (${E2.answered(run)} of ${A().questions} done). Carry on, or start over.`)}
          <div class="btn-row"><button class="btn btn-primary btn-lg" type="button" data-action="kt-resume" id="kt-go">Carry on</button><button class="btn btn-ghost btn-lg" type="button" data-action="kt-start">Start over</button></div>`);
      }

      /* ---------- the questions ---------- */
      const MSG = { single: 'Choose the one that fits best to carry on.', multi: 'Choose at least one to carry on.' };
      function ask() {
        const d = E2.question(run);
        if (!d) { finish(); return; }
        const multi = d.type === 'multi', on = d.pre ? d.pre.v : [], scenario = d.kind === 'scenario', plain = d.sentences;
        const option = (o) => html`<label class="kt-opt${on.includes(o.id) ? ' is-on' : ''}"><input type="${multi ? 'checkbox' : 'radio'}" name="kt-v" value="${o.id}"${attrs({ checked: on.includes(o.id), 'data-exclusive': o.exclusive ? '1' : false })} aria-describedby="kt-hint"><span class="kt-opt-t">${plain ? html`<span class="kt-opt-line">${o.name}</span>` : html`<strong>${o.name}</strong>${o.text ? html`<span>${o.text}</span>` : ''}`}</span></label>`;
        const kind = d.topic === 'feature' ? ['Which feature?', 'orange'] : scenario ? ['Scenario', 'purple'] : ['About you', 'blue'];
        put(html`${tracker(d.n)}
          <form class="card kt-card" id="kt-form" novalidate aria-labelledby="kt-q">
            <p class="kt-kind"><span class="chip c-${kind[1]}">${kind[0]}</span></p>
            <fieldset class="kt-set">
              <legend class="kt-q" id="kt-q">${d.q}</legend>
              <p class="kt-hint" id="kt-hint">${d.hint}${multi ? '' : ' You\u2019ll move straight on.'}</p>
              <div class="kt-opts${plain ? ' is-sentences' : ''}">${d.opts.map(option)}</div>
              <p class="kt-msg" id="kt-msg" role="alert"></p>
            </fieldset>
            <div class="btn-row kt-actions">${d.n > 1 ? html`<button class="btn btn-ghost" type="button" data-action="kt-back">Back</button>` : html`<a class="btn btn-ghost" href="#/">Save and leave</a>`}${scenario ? html`<button class="btn btn-ghost" type="button" data-action="kt-unsure">I\u2019m not sure</button>` : ''}<button class="btn btn-primary${multi ? '' : ' kt-next-key'}" type="submit">${d.n >= d.total ? 'Finish' : 'Next'}</button></div>
          </form>`, '#kt-q');
        S.setActive('assess', run);
        const form = $('#kt-form', main), msg = $('#kt-msg', main);
        const boxes = () => Array.from(form.querySelectorAll('input[name="kt-v"]'));
        /* the choices on screen: a box is ticked or not, one that stands alone ("I haven't used Copilot yet") clears the rest, and a limit (up to 3 goals) switches the others off */
        const refresh = (changed) => {
          if (multi && changed && changed.checked) boxes().forEach((b) => { if (b !== changed && (changed.dataset.exclusive || b.dataset.exclusive)) b.checked = false; });
          boxes().forEach((b) => b.closest('.kt-opt').classList.toggle('is-on', b.checked));
          if (d.max) { const full = boxes().filter((b) => b.checked).length >= d.max; boxes().forEach((b) => { b.disabled = full && !b.checked; b.closest('.kt-opt').classList.toggle('is-off', b.disabled); }); }
        };
        form.addEventListener('change', (e) => { msg.textContent = ''; refresh(e.target); });
        refresh(null);
        let sent = false;
        const go = () => {
          if (sent) return;
          const r = E2.answer(run, boxes().filter((b) => b.checked).map((b) => b.value), false);
          if (r.error) { msg.textContent = r.error === 'many' && d.max ? `Choose up to ${d.max}.` : MSG[d.type]; return; }
          sent = true; next();
        };
        form.addEventListener('submit', (e) => { e.preventDefault(); go(); });
        /* one answer: picking it with the mouse or a finger moves straight on. Picking it with the keyboard (arrows or Space) only picks it: Enter, or the Next button, moves on. */
        if (!multi) {
          let pointer = 0;
          form.addEventListener('pointerdown', (e) => { if (e.target.closest('.kt-opt')) pointer = Date.now(); });
          form.addEventListener('keydown', () => { pointer = 0; });
          form.addEventListener('click', (e) => { const t = e.target; if (pointer && t && t.matches && t.matches('input[name="kt-v"]') && Date.now() - pointer < 1500) { pointer = 0; go(); } });
        }
        announce(`Question ${d.n} of ${d.total}.`);
      }
      const next = () => { S.setActive('assess', run); if (E2.finished(run)) finish(); else ask(); };
      ui.actions['kt-back'] = () => { if (run && E2.back(run)) { S.setActive('assess', run); ask(); } };
      ui.actions['kt-unsure'] = () => { if (run && !E2.answer(run, [], true).error) next(); };

      /* ---------- finishing: the learner profile is on the Your profile page ---------- */
      function finish() {
        const out = S.recordAssessment(E2.result(run));
        run = null; S.saveNow();
        if (!out) { put(html`${head('Test my knowledge', 'Something went wrong with your answers. Please try again.')}<div class="btn-row"><button class="btn btn-primary btn-lg" type="button" data-action="kt-start" id="kt-go">Start again</button></div>`); return; }
        if (out.levelUp || (out.newBadges && out.newBadges.length)) ui.celebrate({ levelUp: out.levelUp, newBadges: out.newBadges });
        ui2.done = out;
        ui.go('/profile');
      }

      const fresh = () => { const a = profile().assessment; run = E2.start(a ? a.asked : []); S.setActive('assess', run); route(); };
      ui.actions['kt-start'] = fresh;
      ui.actions['kt-resume'] = () => route();

      function route() { if (!run) intro(); else ask(); }
      /* a saved check-in: pick it up, or start over. ?start=1 begins a new one, ?monthly=1 comes from the monthly popup (straight to the questions, unless one is waiting). */
      if (ctx && ctx.query && ctx.query.start) fresh();
      else if (run && run.ans.length) resume();
      else if (ctx && ctx.query && ctx.query.monthly) fresh();
      else { run = null; route(); }
    }
  };
})();
