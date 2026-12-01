Deck.scene({
  title: '1 · Texting a forgetful friend',
  notes: [
    'Imagine texting a friend — Sam — with one odd quirk: Sam has no memory between texts. Every time a new text arrives, Sam scrolls to the very top of the thread and re-reads everything before replying.',
    'You ask Sam to fix a bug. One text in, Sam reads one text, replies. Cheap.',
    'Now the agent opens a file. To the model, that file contents is just another incoming “text” — and it triggers another full re-read: your text, Sam’s reply, and the file. Tool results count. An agent doing 20 tool calls is 20 turns.',
    'You ask for a test. Sam re-reads all five texts before replying. Notice the bars: each turn costs a bit more than the last.',
    'Fast-forward a normal agent session. Each turn re-reads everything before it, so the bars form a staircase and the total is the area of the triangle: it grows with the square of the conversation length. A two-word reply at turn 40 still pays to read turns 1–39.',
    'Reveal: Sam is the model. And the thread starts with things you never typed: the system prompt and every tool definition — re-read on every single turn too. Keep that in mind; it matters for the cache.',
  ],
  build({ S, C, A }) {
    const PH = { x: 150, y: 170, w: 560, h: 840 };
    const msgs = [
      { who: 'you', text: 'can you fix the login bug?' },
      { who: 'friend', text: 'on it, opening auth.ts' },
      { who: 'tool', text: '📄 auth.ts (400 lines)' },
      { who: 'friend', text: 'found it: null check, line 88' },
      { who: 'you', text: 'nice! add a test too' },
      { who: 'friend', text: 'done, tests pass' },
    ];
    const col = { you: C.blue, friend: C.green, tool: C.orange };
    const fillc = { you: '#1c2a38', friend: '#1c2e24', tool: '#33261a' };
    const Y0 = 292, STEP = 92, BH = 70;
    const AX = { x: 1070, y: 960, right: 1830 };
    const BW = 44, BG = 60, UNIT = 16;

    let msgLayer, counter, flowPath, flowVis, flowHead, header, friendName, more;
    let lastCount = 0;

    function bubble(i) {
      const m = msgs[i];
      const y = Y0 + i * STEP;
      const g = S.group(msgLayer);
      const t = S.text(0, y + 45, m.text, { size: m.who === 'tool' ? 26 : 30, mono: m.who === 'tool' }, g);
      const w = t.getBBox().width + 44;
      const x = m.who === 'you' ? PH.x + PH.w - 30 - w : PH.x + 30;
      t.setAttribute('x', x + 22);
      t.firstChild.setAttribute('x', x + 22);
      const r = S.rrect(x, y, w, BH, 24, { stroke: col[m.who], fill: fillc[m.who], fillStyle: 'solid', strokeWidth: 2.4 }, g);
      g.insertBefore(r, t);
      return g;
    }

    function bar(k, n) {
      const x = AX.x + 25 + k * BG;
      const h = n * UNIT;
      const r = S.rect(x, AX.y - h, BW, h, { stroke: C.yellow, fill: C.yellow, hachureGap: 6, strokeWidth: 2 });
      const lbl = S.text(x + BW / 2, AX.y + 34, String(k + 1), { size: 24, anchor: 'middle', fill: C.dim });
      const tl = gsap.timeline();
      tl.fromTo(r, { scaleY: 0, svgOrigin: `${x} ${AX.y}` }, { scaleY: 1, svgOrigin: `${x} ${AX.y}`, duration: 0.45, ease: 'power2.out' });
      tl.add(A.fadeIn(lbl, 0.2), 0);
      return tl;
    }

    /** One turn: a text arrives, Sam re-reads from the top, bar grows, Sam replies. */
    function turn(inIdx, replyIdx, barIdx) {
      const tl = gsap.timeline();
      const n = inIdx + 1;
      const who = msgs[inIdx].who;
      tl.add(A.pop(bubble(inIdx), { origin: who === 'you' ? '100% 50%' : '0% 50%' }));

      const hl = S.group(msgLayer, { opacity: 0 });
      S.rrect(170, Y0 - 7, 520, BH + 14, 26, { stroke: 'none', fill: C.yellow, fillStyle: 'solid' }, hl);
      const per = 0.26;
      tl.set(hl, { opacity: 0.22, y: 0 }, '+=0.15');
      tl.addLabel('read');
      if (n > 1) tl.to(hl, { y: (n - 1) * STEP, duration: per * (n - 1), ease: 'none' }, 'read');
      tl.add(A.count(counter, lastCount, n, { dur: Math.max(0.3, per * (n - 1)), ease: 'none' }), 'read');
      tl.add(A.flow(flowPath, { count: Math.min(n + 1, 6), dur: 0.8 }), 'read');
      lastCount = n;
      tl.to(hl, { opacity: 0, duration: 0.3 });
      tl.add(bar(barIdx, n), '<');
      if (replyIdx != null) tl.add(A.pop(bubble(replyIdx), { origin: '0% 50%' }), '+=0.15');
      return tl;
    }

    return [
      // 0 — set the scene
      (tl) => {
        const h = S.text(110, 112, 'texting a friend who forgets everything', { size: 62 });
        const phone = S.group();
        S.rrect(PH.x, PH.y, PH.w, PH.h, 52, { stroke: C.dim, fill: C.panel, fillStyle: 'solid', strokeWidth: 3 }, phone);
        S.rrect(PH.x + PH.w / 2 - 60, PH.y + 14, 120, 16, 8, { stroke: C.faint, fill: C.faint, fillStyle: 'solid' }, phone);
        const hd = S.group();
        S.circle(222, 228, 40, { stroke: C.green, strokeWidth: 2.4 }, hd);
        header = S.text(258, 240, 'Sam', { size: 34, fill: C.green }, hd);
        S.line(178, 266, 682, 266, { stroke: C.faint, strokeWidth: 2 }, hd);
        msgLayer = S.group();

        const friend = S.person(1260, 175, 200, C.green);
        friendName = S.text(1260, 432, 'Sam', { size: 40, anchor: 'middle', fill: C.green });

        const lab = S.text(1440, 250, 're-reading', { size: 34, fill: C.dim });
        counter = S.text(1440, 345, '0', { size: 96, fill: C.yellow });
        const lab2 = S.text(1440, 395, 'texts', { size: 30, fill: C.dim });

        flowVis = S.el('path', { d: 'M716,430 C840,330 1000,300 1160,300', fill: 'none', stroke: C.orange, 'stroke-width': 4, 'stroke-dasharray': '2 16', 'stroke-linecap': 'round', opacity: 0.8 }, S.layer);
        flowPath = flowVis;
        flowHead = S.arrow([[1130, 302], [1162, 300]], { stroke: C.orange, strokeWidth: 3, head: 18 });

        const axes = S.group();
        S.line(AX.x, AX.y, AX.right, AX.y, { stroke: C.dim, strokeWidth: 2.4 }, axes);
        S.line(AX.x, AX.y, AX.x, 600, { stroke: C.dim, strokeWidth: 2.4 }, axes);
        S.text(AX.right, AX.y + 70, 'turn →', { size: 28, anchor: 'end', fill: C.dim }, axes);
        const yl = S.text(0, 0, 'texts re-read', { size: 28, anchor: 'middle', fill: C.dim }, axes);
        yl.setAttribute('transform', `translate(${AX.x - 22},${AX.y - 180}) rotate(-90)`);

        tl.add(A.write(h, { dur: 1.1 }));
        tl.add(A.draw(phone, { dur: 0.9 }), 0.2);
        tl.add(A.draw(hd, { dur: 0.5 }), 0.8);
        tl.add(A.draw(friend, { dur: 0.7 }), 0.6);
        tl.add(A.write(friendName), 1.1);
        tl.add(A.write(lab), 1.4);
        tl.add(A.fadeIn(counter), 1.6);
        tl.add(A.write(lab2), 1.7);
        tl.add(A.fadeIn(flowVis), 1.6);
        tl.add(A.draw(flowHead, { dur: 0.3 }), 1.8);
        tl.add(A.draw(axes, { dur: 0.7 }), 1.9);
      },

      // 1 — first text
      (tl) => tl.add(turn(0, 1, 0)),

      // 2 — tool result is a text too
      (tl) => {
        tl.add(turn(2, 3, 1));
        const note = S.text(760, 560, 'tool output\n= another text!', { size: 32, fill: C.orange }, msgLayer);
        const arr = S.arrow([[750, 548], [640, 524], [528, 512]], { stroke: C.orange, strokeWidth: 2.6, head: 16 }, msgLayer);
        tl.add(A.write(note), 0.4);
        tl.add(A.draw(arr, { dur: 0.4 }), 0.9);
      },

      // 3 — third turn
      (tl) => tl.add(turn(4, 5, 2)),

      // 4 — fast-forward: the staircase
      (tl) => {
        more = S.text(430, 880, '⋮  …and 9 more turns', { size: 32, anchor: 'middle', fill: C.dim });
        tl.add(A.write(more));
        tl.addLabel('ff', '+=0.1');
        for (let k = 3; k < 12; k++) tl.add(bar(k, 2 * k + 1), `ff+=${(k - 3) * 0.17}`);
        tl.add(A.count(counter, lastCount, 23, { dur: 9 * 0.17 + 0.3, ease: 'none' }), 'ff');
        tl.add(A.flow(flowPath, { count: 12, gap: 0.12, dur: 0.7 }), 'ff');
        lastCount = 23;

        const tri = S.line(AX.x + 25, AX.y, AX.x + 25 + 11 * BG + BW, AX.y - 23 * UNIT, { stroke: C.red, strokeWidth: 3, roughness: 1.4 });
        const n2 = S.text(1110, 628, 'total reading grows like N²', { size: 36, fill: C.red });
        tl.add(A.draw(tri, { dur: 0.6 }), '>+0.2');
        tl.add(A.write(n2), '<+0.2');
      },

      // 5 — reveal: the friend is the model, and there's a hidden prefix
      (tl) => {
        const strike = S.group();
        S.line(1205, 422, 1315, 418, { stroke: C.red, strokeWidth: 4 }, strike);
        const model = S.text(1260, 492, 'the model', { size: 44, anchor: 'middle', fill: C.yellow });
        tl.add(A.draw(strike, { dur: 0.4 }));
        tl.add(A.write(model), '>-0.1');
        tl.add(A.retext(header, 'the model', { fill: C.yellow }), '<');

        tl.add(A.fadeOut(more, 0.3), '>');
        tl.to(msgLayer, { y: 132, duration: 0.7, ease: 'power2.inOut' }, '<');

        const pre = S.group();
        S.rrect(178, 284, 504, 54, 14, { stroke: C.purple, fill: '#2a2238', fillStyle: 'solid' }, pre);
        S.text(200, 320, 'system prompt (~10k tokens)', { size: 24, mono: true, fill: C.purple }, pre);
        S.rrect(178, 348, 504, 54, 14, { stroke: C.yellow, fill: '#332d1a', fillStyle: 'solid' }, pre);
        S.text(200, 384, 'tool definitions (JSON schemas)', { size: 24, mono: true, fill: C.yellow }, pre);
        tl.add(A.draw(pre, { dur: 0.6 }), '>-0.1');

        tl.add(A.fadeOut(flowVis, 0.3), '<');
        tl.add(A.fadeOut(flowHead, 0.3), '<');
        const note = S.text(770, 352, 'never typed, always re-read', { size: 30, fill: C.purple });
        const arr = S.arrow([[760, 342], [728, 342], [698, 342]], { stroke: C.purple, strokeWidth: 2.6, head: 16 });
        tl.add(A.write(note), '>');
        tl.add(A.draw(arr, { dur: 0.4 }), '>-0.3');
      },
    ];
  },
});
