Deck.scene({
  title: '13 · Subagents',
  notes: [
    'You ask the main agent a question that needs digging: how do billing retries work?',
    'Without help, the digging lands in your session: 14 files, 30k tokens, and they stay there, re-read on every turn for the rest of the session.',
    'With a subagent, the main agent hands the digging off. The subagent starts with a fresh, empty context, reads the 14 files there, and sends back a 1k summary. The 30k never touches your session, and it’s thrown away when the subagent is done. Your main session keeps its model and its cache.',
    'And you get to choose the model for each job. Exploring a codebase or researching the web is mostly reading and summarising: a small, fast model does it well at a fraction of the price per token. Save the big model for the calls that need judgment.',
  ],
  build({ S, C, A }) {
    const main = { x: 150, y: 340, w: 380 };
    let st, dig, dl;

    return [
      (tl) => {
        const h = S.text(110, 112, 'subagents', { size: 62 });
        tl.add(A.write(h, { dur: 0.5 }));
        const m = ModelIcon(S, 340, 240, 90);
        const ml = S.text(410, 252, 'main agent', { size: 32, fill: C.purple });
        tl.add(A.draw(m, { dur: 0.5 }), 0.3);
        tl.add(A.write(ml), '>');
        st = Stack(S, {
          x: main.x, y: main.y, w: main.w, pxPerK: 8, minH: 40, gap: 8, labelSize: 22,
          blocks: [
            { label: 'system prompt', k: 10, color: 'purple' },
            { label: 'tool definitions', k: 14, color: 'yellow' },
            { label: 'you: explain retries', k: 0.1, color: 'blue' },
          ],
        });
        st.items.forEach((it, i) => tl.add(A.draw(it.g, { dur: 0.4 }), 0.6 + i * 0.15));
      },

      // without: the digging lands in the main session
      (tl) => {
        dig = st.add({ label: 'read 14 files', k: 30, color: 'orange' });
        tl.add(A.pop(dig.g, { origin: '50% 0%' }));
        dl = S.text(main.x + main.w + 30, dig.y + dig.h / 2 + 10, 're-read\nevery turn', { size: 34, fill: C.red });
        tl.add(A.write(dl), '>');
      },

      // with: a subagent does it in its own fresh context
      (tl) => {
        tl.add(A.fadeOut(dl, 0.3));
        tl.to(dig.g, { opacity: 0, scaleY: 0, svgOrigin: `${main.x} ${dig.y}`, duration: 0.5, ease: 'power2.in' }, '<');

        const SX = 880;
        const sub = ModelIcon(S, SX + 50, 400, 64, null, 'green');
        const sl = S.text(SX + 100, 412, 'explore subagent', { size: 30, fill: C.green });
        const hand = S.arrow([[main.x + main.w + 10, 460], [700, 380], [SX + 8, 400]], { stroke: C.dim, strokeWidth: 2.4, head: 14 });
        tl.add(A.draw(hand, { dur: 0.4 }), '>');
        tl.add(A.draw(sub, { dur: 0.4 }), '>');
        tl.add(A.write(sl), '>');

        const sst = Stack(S, {
          x: SX, y: 470, w: 380, pxPerK: 8, minH: 40, gap: 8, labelSize: 22,
          blocks: [
            { label: 'task: find retries', k: 0.2, color: 'blue' },
            { label: 'read 14 files', k: 30, color: 'orange' },
          ],
        });
        const frame = S.rrect(SX - 20, 455, 420, sst.bottom - 455 + 20, 18, { stroke: C.green, strokeWidth: 2.2, strokeLineDash: [8, 8] });
        tl.add(A.fadeIn(frame, 0.3), '>');
        sst.items.forEach((it) => tl.add(A.pop(it.g, { origin: '50% 0%' }), '>'));
        const fresh = S.text(SX + 190, sst.bottom + 70, 'fresh context', { size: 30, anchor: 'middle', fill: C.green });
        tl.add(A.write(fresh), '>');

        // only the summary comes back
        const sumY = dig.y;
        const back = S.el('path', { d: `M${SX - 20},${sst.bottom - 40} C760,${sst.bottom} 700,${sumY + 20} ${main.x + main.w},${sumY + 20}`, fill: 'none', stroke: 'none' }, S.layer);
        tl.add(A.flow(back, { count: 4, gap: 0.12, dur: 0.8, color: C.green, r: 8 }), '>');
        const sum = MiniBlock(S, main.x, sumY, main.w, 40, 'green', 'summary', null, 22);
        S.text(main.x + main.w - 14, sumY + 28, '1k', { size: 22, mono: true, anchor: 'end', fill: C.dim }, sum);
        tl.add(A.pop(sum, { origin: '50% 0%' }), '>-0.2');
      },

      // pick the right model for the job
      (tl) => {
        const X = 1400;
        const jobs = [
          ['explore the code', 'small model', 'green', 34],
          ['research the web', 'small model', 'green', 34],
          ['tricky design call', 'big model', 'purple', 60],
        ];
        jobs.forEach(([job, model, col, sz], i) => {
          const y = 230 + i * 200;
          const g = S.group();
          S.rrect(X, y, 420, 160, 20, { stroke: C.faint, strokeWidth: 2 }, g);
          S.text(X + 30, y + 55, job, { size: 32 }, g);
          ModelIcon(S, X + 30 + sz / 2, y + 110, sz, g, col);
          S.text(X + 50 + sz, y + 120, model, { size: 28, fill: C[col] }, g);
          tl.add(A.draw(g, { dur: 0.5 }), i ? '>-0.2' : 0);
        });
      },
    ];
  },
});
