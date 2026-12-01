/* PLAIGROUND · the rank-up scene. Pip (in the colour of the rank the player is leaving) stands right beside the player's icon. The colour of the new rank fills him up from his feet to
   his head, then he reaches out an arm and touches the icon's border, and the new colour spreads from his hand all the way round it. Pip's cheer at the end is in the new colour. It is played
   with the Web Animations API from positions measured on the page, so it fits whatever size the popup is. With reduced motion (or if the browser cannot animate) the finished picture is shown
   straight away. */
(function () {
  'use strict';
  const FD = (window.FD = window.FD || {});
  const ui = FD.ui;
  const { flat } = FD.u;

  /* the timeline, in milliseconds: the colour fills Pip, he reaches out, touches the border (the colour spreads), then lets go */
  const T = { fill: 380, filled: 1420, reach: 1560, touch: 2160, hold: 450, back: 250, end: 3300 };
  /* Pip's reaching arm is drawn straight out from his shoulder at (166, 166) in his own 220 x 240 picture: a line 33 long (a dash of a very long line, see FD.pip) with a round hand 7.5 past its end; at rest it points 40 degrees up */
  const ARM = { rest: -40, shoulder: [166, 166], length: 33, hand: 7.5 };
  const rad = 180 / Math.PI;

  ui.playRankUp = (root) => {
    const stage = root.querySelector('.rankup-art'); if (!stage) return;
    const pipBox = stage.querySelector('.rankup-pip'), oldPip = stage.querySelector('.rankup-pip-old'), newPip = stage.querySelector('.rankup-pip-new');
    const who = stage.querySelector('.rankup-who'), oldRing = stage.querySelector('.rankup-old'), newRing = stage.querySelector('.rankup-new'), splash = stage.querySelector('.rankup-splash');
    const arm = newPip && newPip.querySelector('.pip-arm'), armLine = arm && arm.querySelector('path');
    const texts = Array.from(root.querySelectorAll('.rankup-lead, .rankup-name, .rankup-next'));
    const celebrate = () => { FD.fx.confetti({ count: 260 }); FD.fx.play('badge'); FD.fx.haptic([30, 40, 60]); };
    const cheer = () => { if (stage.isConnected) pipBox.innerHTML = flat(FD.pip('cheer', { size: 124, color: stage.dataset.rank })); };
    const finish = () => { who.classList.add('is-done'); stage.classList.add('is-done'); cheer(); };
    if (FD.u.reduceMotion() || typeof stage.animate !== 'function' || !armLine) { finish(); celebrate(); return; }

    /* where things are, in pixels from the top left of the scene: Pip's shoulder, the icon's centre and its radius, and the point on its border nearest his shoulder (where his hand lands) */
    const k = pipBox.offsetWidth / 220;
    const sx = pipBox.offsetLeft + k * ARM.shoulder[0], sy = pipBox.offsetTop + k * ARM.shoulder[1];
    const r = who.offsetWidth / 2, cx = who.offsetLeft + r, cy = who.offsetTop + who.offsetHeight / 2;
    const band = r - Math.max(3, who.offsetWidth * 0.04); /* the middle of the coloured band of the border */
    const hand = k * (ARM.length + ARM.hand), reachTo = Math.hypot(cx - sx, cy - sy) - band; /* how far the hand has to go from his shoulder to touch the band */
    /* he leans a few pixels towards the icon (so the arm does not have to be much longer than it is), then the arm covers what is left */
    const lean = Math.min(10, Math.max(0, (reachTo - hand) * 0.45));
    const sx2 = sx + lean, d2 = Math.hypot(cx - sx2, cy - sy) || 1;
    const tx = cx - ((cx - sx2) / d2) * band, ty = cy - ((cy - sy) / d2) * band;
    const aim = Math.atan2(ty - sy, tx - sx2) * rad, dash = Math.max(ARM.length, Math.hypot(tx - sx2, ty - sy) / k - ARM.hand);
    const origin = `${(((tx - who.offsetLeft) / who.offsetWidth) * 100).toFixed(1)}% ${(((ty - who.offsetTop) / who.offsetHeight) * 100).toFixed(1)}%`;

    /* 1. the new colour fills Pip from the bottom up (a second Pip in the new colour is uncovered over the first), and the first is put away once it is covered */
    newPip.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', offset: 0.97 }, { clipPath: 'inset(-30% -300% -10% -300%)' }], { delay: T.fill, duration: T.filled - T.fill, easing: 'cubic-bezier(.45, .05, .35, 1)', fill: 'both' });
    oldPip.animate([{ opacity: 1 }, { opacity: 0 }], { delay: T.filled, duration: 1, fill: 'forwards' });
    pipBox.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07, .95)', offset: 0.45 }, { transform: 'scale(1)' }], { delay: T.filled - 160, duration: 380, easing: 'ease-out' });

    /* 2. he reaches out and touches the border, holds it there while the colour spreads, then lets go */
    const rest = `rotate(${ARM.rest}deg)`, touch = `rotate(${aim.toFixed(2)}deg)`, e = (ms) => ms / T.end;
    const short = `${ARM.length} 1500`, long = `${dash.toFixed(2)} 1500`;
    arm.animate([
      { offset: 0, transform: rest }, { offset: e(T.reach), transform: rest, easing: 'cubic-bezier(.3, 0, .2, 1)' },
      { offset: e(T.touch), transform: touch }, { offset: e(T.touch + T.hold), transform: touch, easing: 'ease-in-out' },
      { offset: e(T.touch + T.hold + T.back), transform: rest }, { offset: 1, transform: rest }
    ], { duration: T.end, easing: 'linear', fill: 'both' });
    armLine.animate([
      { offset: 0, strokeDasharray: short }, { offset: e(T.reach), strokeDasharray: short, easing: 'cubic-bezier(.3, 0, .2, 1)' },
      { offset: e(T.touch), strokeDasharray: long }, { offset: e(T.touch + T.hold), strokeDasharray: long, easing: 'ease-in-out' },
      { offset: e(T.touch + T.hold + T.back), strokeDasharray: short }, { offset: 1, strokeDasharray: short }
    ], { duration: T.end, easing: 'linear', fill: 'both' });
    if (lean > 0.5) pipBox.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${lean.toFixed(1)}px)`, offset: 0.4 }, { transform: `translateX(${lean.toFixed(1)}px)`, offset: 0.75 }, { transform: 'translateX(0)' }], { delay: T.reach + 80, duration: T.touch + T.hold + T.back - T.reach, easing: 'ease-in-out' });

    /* 3. the touch: a ring of the new colour spreads out from his hand, the old border gives a little, and the new border is uncovered outwards from where he touched it */
    splash.style.left = tx.toFixed(1) + 'px'; splash.style.top = ty.toFixed(1) + 'px';
    splash.animate([{ opacity: 0.95, transform: 'translate(-50%, -50%) scale(.3)' }, { opacity: 0, transform: 'translate(-50%, -50%) scale(2.2)' }], { delay: T.touch, duration: 650, easing: 'ease-out', fill: 'forwards' });
    oldRing.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.35 }, { transform: 'scale(1)' }], { delay: T.touch, duration: 320, easing: 'ease-out' });
    const reveal = newRing.animate([{ clipPath: `circle(0% at ${origin})` }, { clipPath: `circle(118% at ${origin})` }], { delay: T.touch + 30, duration: 900, easing: 'cubic-bezier(.45, .05, .35, 1)', fill: 'both' });
    reveal.finished.then(() => { who.classList.add('is-done'); reveal.cancel(); }).catch(() => { /* the popup was closed first */ });
    texts.forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(10px) scale(.96)' }, { opacity: 1, transform: 'none' }], { delay: T.touch + 260 + i * 140, duration: 420, easing: 'cubic-bezier(.2, 1.2, .3, 1)', fill: 'backwards' }));

    /* sounds, confetti and Pip's cheer, on cue (nothing happens if the popup was closed before its moment) */
    const cue = (ms, fn) => setTimeout(() => { if (stage.isConnected) fn(); }, ms);
    cue(T.fill, () => FD.fx.play('whoosh'));
    cue(T.touch + 40, celebrate);
    cue(T.touch + T.hold + T.back + 20, cheer);
  };
})();
