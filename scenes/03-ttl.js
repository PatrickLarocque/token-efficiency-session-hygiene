Deck.scene({
  title: '3 · The cache has a timer',
  notes: [
    'Now a realistic long session: ~150k tokens after a couple of hours of work, all cached. But the cache doesn’t live forever. It has a time-to-live: often around an hour in harnesses like Claude Code (we’ll use 1 h), but 5 minutes by default over the API. Check your own tool; Devin, Copilot and others differ.',
    'Each turn that hits the cache resets the clock. While you’re actively working, the session stays warm and cheap.',
    'Then you go to lunch. The clock runs out and the provider evicts the cache. Nothing on your screen changes; the session looks exactly the same. But the bookmark is gone.',
    'You come back and type “hey, where were we?”. A tiny message, but the model must re-read and re-cache all 150k tokens at full price plus the write premium: ~188k token-equivalents instead of ~15k. About 12× more, just for coming back. Multiply by every engineer, every lunch, every meeting. This is where Session Hygiene comes in.',
  ],
  build({ S, C, A }) {
    const blocks = [
      { label: 'system prompt', k: 10, color: 'purple' },
      { label: 'tool definitions', k: 14, color: 'yellow' },
      { label: '~2 hours of work\nmessages, files,\ntool output…', k: 126, color: 'dim' },
    ];
    const N = blocks.length;
    const TC = { x: 900, y: 560, r: 140 };
    const TTL = 3600;
    const timerState = { rem: TTL };
    let st, head, ov, brace, bl, timerArc, timerTxt, resetNote, cup;

    function renderTimer() {
      const frac = Math.max(0, timerState.rem / TTL);
      timerArc.setAttribute('d', S.arcD(TC.x, TC.y, TC.r - 22, 0, 360 * frac - 0.001));
      const s = Math.max(0, Math.round(timerState.rem));
      timerTxt.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }
    const timerTo = (rem, dur, ease = 'none') => gsap.timeline().to(timerState, { rem, duration: dur, ease, onUpdate: renderTimer, lazy: false });

    return [
      // 0 — warm session + timer
      (tl) => {
        const h = S.text(110, 112, 'the cache has a timer', { size: 62 });
        tl.add(A.write(h, { dur: 0.9 }));
        st = Stack(S, { x: 150, y: 180, w: 380, pxPerK: 4.6, blocks });
        st.items.forEach((it, i) => tl.add(A.draw(it.g, { dur: 0.5 }), 0.3 + i * 0.15));
        ov = st.cacheOverlay(N);
        tl.add(A.draw(ov, { dur: 0.6 }), '>');
        head = st.readHead();
        brace = st.brace(0, N - 1, C.green, 16);
        tl.add(A.draw(brace, { dur: 0.4 }), '<');
        const m = (st.top + st.bottom) / 2;
        bl = S.text(st.x + st.w + 60, m + 10, '150k\ncached', { size: 34, fill: C.green });
        tl.add(A.write(bl), '>');

        const timer = S.group();
        S.text(TC.x, 375, 'time-to-live: 1 h', { size: 40, anchor: 'middle' }, timer);
        S.circle(TC.x, TC.y, TC.r * 2, { stroke: C.dim, strokeWidth: 2.4 }, timer);
        S.circle(TC.x, TC.y, (TC.r - 44) * 2, { stroke: C.faint, strokeWidth: 1.6 }, timer);
        timerArc = S.el('path', { fill: 'none', stroke: C.green, 'stroke-width': 18, 'stroke-linecap': 'round' }, timer);
        timerTxt = S.text(TC.x, TC.y + 22, '60:00', { size: 54, anchor: 'middle', mono: true }, timer);
        S.text(TC.x, 775, '(5 min over the API)', { size: 26, anchor: 'middle', fill: C.dim }, timer);
        timerState.rem = TTL;
        renderTimer();
        tl.add(A.draw(timer, { dur: 0.7 }), 0.8);
      },

      // 1 — activity keeps it warm
      (tl) => {
        tl.add(timerTo(2000, 1.6));
        const ping = (y) => {
          const g = S.group();
          S.rrect(1110, y, 170, 52, 18, { stroke: C.blue, fill: '#1c2a38', fillStyle: 'solid' }, g);
          S.text(1195, y + 35, 'new turn', { size: 26, anchor: 'middle', fill: C.blue, mono: true }, g);
          return g;
        };
        const p1 = ping(440);
        tl.add(A.pop(p1), '>');
        tl.add(timerTo(TTL, 0.45, 'power2.out'), '>');
        resetNote = S.text(1110, 590, 'each turn\nresets it', { size: 32, fill: C.green });
        tl.add(A.write(resetNote), '<');
        tl.add(timerTo(2400, 1.2), '>+0.2');
        const p2 = ping(500);
        tl.add(A.pop(p2), '>');
        tl.add(timerTo(TTL, 0.45, 'power2.out'), '>');
        tl.add(A.fadeOut(p1, 0.4), '>+0.4');
        tl.add(A.fadeOut(p2, 0.4), '<');
      },

      // 2 — lunch: evicted
      (tl) => {
        tl.add(A.fadeOut(resetNote, 0.3));
        cup = S.group();
        const cx = 1180, cy = 520;
        S.rrect(cx - 46, cy - 40, 92, 96, 14, { stroke: C.ink, strokeWidth: 2.6 }, cup);
        S.path(`M${cx + 46},${cy - 17} Q${cx + 81},${cy - 15} ${cx + 79},${cy + 10} Q${cx + 77},${cy + 35} ${cx + 46},${cy + 33}`, { stroke: C.ink, strokeWidth: 2.6 }, cup);
        [-24, 0, 22].forEach((d) => S.path(`M${cx + d},${cy - 53} Q${cx + d - 10},${cy - 70} ${cx + d},${cy - 85} Q${cx + d + 10},${cy - 100} ${cx + d},${cy - 115}`, { stroke: C.dim, strokeWidth: 2, roughness: 0.6 }, cup));
        S.text(cx, cy + 110, 'lunch', { size: 32, anchor: 'middle', fill: C.dim }, cup);
        tl.add(A.draw(cup, { dur: 0.7 }), '>');
        tl.add(timerTo(0, 2.2, 'power1.in'), '>');
        tl.to(timerArc, { attr: { stroke: C.red }, duration: 0.3 }, '>-0.4');
        tl.to(timerTxt, { attr: { fill: C.red }, duration: 0.3 }, '<');
        tl.addLabel('evict', '>+0.2');
        tl.to(ov, { opacity: 0, duration: 0.8 }, 'evict');
        tl.to(brace, { opacity: 0, duration: 0.5 }, 'evict');
        tl.add(A.retext(bl, 'expired', { fill: C.red }), 'evict+=0.3');
      },

      // 3 — "hey, where were we?"
      (tl) => {
        const it = st.add({ label: 'you: where were we?', k: 0.1, color: 'blue' });
        tl.add(A.pop(it.g, { origin: '50% 0%' }));
        tl.add(st.sweep(head, [[N, 2.4]]), '+=0.1');
        const redo = st.brace(0, N, C.red, 16);
        tl.add(A.draw(redo, { dur: 0.5 }), '>-0.3');
        tl.add(A.retext(bl, 'all of it,\nfull price', { fill: C.red }), '<');
        tl.add(A.fadeOut(cup, 0.4), 0);

        const X = 1200, W = 600;
        const box = S.group();
        S.text(X, 330, 'coming back to 150k', { size: 40 }, box);
        S.text(X, 420, 'cache still warm', { size: 30, fill: C.green }, box);
        S.rect(X, 438, (15 / 188) * W, 46, { stroke: C.green, fill: C.green, hachureGap: 6 }, box);
        S.text(X + (15 / 188) * W + 20, 472, '15k', { size: 28, mono: true, fill: C.green }, box);
        S.text(X, 560, 'cache expired', { size: 30, fill: C.red }, box);
        const big = S.rect(X, 578, W, 46, { stroke: C.red, fill: C.red, hachureGap: 6 });
        S.text(X, 668, '188k', { size: 28, mono: true, fill: C.red }, box);
        const x12 = S.text(X, 790, '≈ 12× the cost', { size: 64, fill: C.yellow });
        const foot = S.text(X, 845, 'illustrative @ $5/MTok: ~$0.08 vs ~$0.94', { size: 24, fill: C.dim });
        tl.add(A.draw(box, { dur: 0.6 }), 0.6);
        tl.fromTo(big, { scaleX: 0, svgOrigin: `${X} 600` }, { scaleX: 1, svgOrigin: `${X} 600`, duration: 1.1, ease: 'power2.out' }, '>');
        tl.add(A.write(x12), '>');
        tl.add(A.write(foot), '>');
      },
    ];
  },
});
