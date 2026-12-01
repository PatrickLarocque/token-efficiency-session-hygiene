Deck.scene({
  title: '6 · A good handoff',
  notes: [
    'What goes in a handoff doc. The goal: what are we trying to do. Decisions and why: the reasoning is the part a fresh session can’t rediscover. Current state: what works, what’s half done. Next steps. Gotchas: dead ends, flaky tests, files to watch.',
    'How: ask the agent to write it, ideally before the cache goes cold, since writing it reads the whole session once. Skim and fix it, because you know what actually matters. Then start a new session and point it at the file. Some teams keep these in docs/ or commit them next to the work.',
    'And the cost: resuming a cold 150k session costs ~188k token-equivalents. A fresh session with a 2k handoff costs ~33k: the system prompt and tools plus the doc. Cheaper, and the model starts focused instead of wading through two hours of history.',
  ],
  build({ S, C, A }) {
    return [
      (tl) => {
        const h = S.text(110, 112, 'a good handoff', { size: 62 });
        tl.add(A.write(h, { dur: 0.8 }));
        const paper = S.group();
        S.path('M220,180 H700 L760,240 V960 H220 Z', { stroke: C.ink, fill: C.panel, fillStyle: 'solid', strokeWidth: 2.6 }, paper);
        S.path('M700,180 V240 H760', { stroke: C.ink, strokeWidth: 2.2 }, paper);
        tl.add(A.draw(paper, { dur: 0.7 }), 0.3);
        const title = S.text(260, 250, 'HANDOFF.md', { size: 38, mono: true, fill: C.blue });
        tl.add(A.write(title), '>');
        const secs = [
          ['goal', C.ink],
          ['decisions & why', C.yellow],
          ['current state', C.green],
          ['next steps', C.blue],
          ['gotchas', C.red],
        ];
        secs.forEach(([name, col], i) => {
          const y = 330 + i * 125;
          const t = S.text(260, y, '# ' + name, { size: 32, fill: col });
          const lines = S.group();
          [[440, 0], [330, 30]].forEach(([w, dy]) => {
            const yy = y + 34 + dy;
            S.path(`M262,${yy} L${262 + w},${yy}`, { stroke: C.faint, strokeWidth: 4, roughness: 1.8 }, lines);
          });
          tl.add(A.write(t), '>-0.1');
          tl.add(A.draw(lines, { dur: 0.35 }), '>-0.1');
        });
      },

      (tl) => {
        const items = [
          ['1', 'ask the agent to write it', 'before the cache goes cold'],
          ['2', 'skim it, fix it', 'you know what matters'],
          ['3', 'new session:', '“read HANDOFF.md, continue”'],
        ];
        items.forEach(([n, a, b], i) => {
          const y = 300 + i * 140;
          const g = S.group();
          S.circle(940, y - 12, 56, { stroke: C.yellow, strokeWidth: 2.6 }, g);
          S.text(940, y, n, { size: 34, anchor: 'middle', fill: C.yellow }, g);
          const ta = S.text(1000, y, a, { size: 38 });
          const tb = S.text(1000, y + 44, b, { size: 28, fill: C.dim });
          tl.add(A.draw(g, { dur: 0.4 }), i === 0 ? 0 : '>');
          tl.add(A.write(ta), '>-0.1');
          tl.add(A.write(tb), '>');
        });
      },

      (tl) => {
        const X = 1240, P = 3;
        const l1 = S.text(920, 780, 'resume cold', { size: 32, fill: C.red });
        const b1 = S.rect(X, 752, 188 * P, 40, { stroke: C.red, fill: C.red, hachureGap: 6 });
        const v1 = S.text(X, 830, '188k', { size: 26, mono: true, fill: C.red });
        const l2 = S.text(920, 900, 'fresh + handoff', { size: 32, fill: C.green });
        const b2 = S.rect(X, 872, 33 * P, 40, { stroke: C.green, fill: C.green, hachureGap: 6 });
        const v2 = S.text(X + 33 * P + 18, 902, '33k', { size: 26, mono: true, fill: C.green });
        tl.add(A.write(l1));
        tl.fromTo(b1, { scaleX: 0, svgOrigin: `${X} 772` }, { scaleX: 1, svgOrigin: `${X} 772`, duration: 0.9, ease: 'power2.out' }, '>');
        tl.add(A.fadeIn(v1), '>');
        tl.add(A.write(l2), '>');
        tl.fromTo(b2, { scaleX: 0, svgOrigin: `${X} 892` }, { scaleX: 1, svgOrigin: `${X} 892`, duration: 0.5, ease: 'power2.out' }, '>');
        tl.add(A.fadeIn(v2), '>');
      },
    ];
  },
});
