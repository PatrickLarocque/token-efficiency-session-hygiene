Deck.scene({
  title: '11 · Turn rituals into tools & skills',
  notes: [
    'Watch for the same shape of work coming back. Every Monday you ask the agent to triage CI failures, and every time it starts from zero: searching, reading, trying commands, recovering from mistakes. Roughly the same 40k of exploring, four times over.',
    'The second or third time you notice it, stop and ask the agent to capture it: build the script, or write the steps down as a skill. From then on each run is short and predictable, because the figuring-out already happened once.',
    'Which one? If it is the same steps every time, make it a tool or a script: deterministic, testable, almost no tokens. If it needs judgment, make it a skill: a written recipe the agent follows, which only loads when it is needed.',
  ],
  build({ S, C, A }) {
    const days = ['Mon', 'Tue', 'Wed', 'Thu'];
    const X = (i) => 150 + i * 430;

    return [
      (tl) => {
        const h = S.text(110, 112, 'doing it again?', { size: 62 });
        tl.add(A.write(h, { dur: 0.6 }));
        days.forEach((d, i) => {
          const g = S.group();
          S.text(X(i), 215, d, { size: 28, fill: C.dim }, g);
          MiniBlock(S, X(i), 232, 380, 46, 'blue', 'you: triage the CI failures', g, 19);
          const b = MiniBlock(S, X(i), 290, 380, 140, 'orange', 'explore, read, retry…', g, 22);
          S.text(X(i) + 362, 368, '40k', { size: 22, mono: true, anchor: 'end', fill: C.dim }, b);
          tl.add(A.draw(g, { dur: 0.5 }), 0.5 + i * 0.35);
        });
        const t = S.text(150, 495, '160k', { size: 40, fill: C.orange });
        tl.add(A.write(t), '>');
      },

      (tl) => {
        const card = S.group();
        S.rrect(760, 466, 400, 58, 16, { stroke: C.yellow, fill: TINT.yellow, fillStyle: 'solid', strokeWidth: 2.6 }, card);
        S.text(960, 505, '/ci-triage', { size: 30, mono: true, anchor: 'middle', fill: C.yellow }, card);
        tl.add(A.pop(card));
        days.forEach((d, i) => {
          const g = S.group();
          S.text(X(i), 580, d, { size: 28, fill: C.dim }, g);
          MiniBlock(S, X(i), 597, 380, 46, 'blue', 'you: /ci-triage', g, 19);
          const b = MiniBlock(S, X(i), 655, 380, 44, 'green', 'run the recipe', g, 22);
          S.text(X(i) + 362, 684, '5k', { size: 22, mono: true, anchor: 'end', fill: C.dim }, b);
          tl.add(A.draw(g, { dur: 0.4 }), `>-${i ? 0.2 : 0}`);
        });
        const t = S.text(150, 760, '20k', { size: 40, fill: C.green });
        tl.add(A.write(t), '>');
      },

      (tl) => {
        const mk = (x, w, title, sub, col, icon) => {
          const g = S.group();
          S.rrect(x, 820, w, 170, 22, { stroke: C[col], strokeWidth: 2.6 }, g);
          icon(g, x + 70, 905);
          S.text(x + 140, 890, title, { size: 40, fill: C[col] }, g);
          S.text(x + 140, 940, sub, { size: 28, fill: C.dim }, g);
          return g;
        };
        const gear = (g, cx, cy) => {
          S.circle(cx, cy, 64, { stroke: C.green, strokeWidth: 2.6 }, g);
          S.circle(cx, cy, 22, { stroke: C.green, strokeWidth: 2.2 }, g);
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4;
            S.line(cx + 32 * Math.cos(a), cy + 32 * Math.sin(a), cx + 44 * Math.cos(a), cy + 44 * Math.sin(a), { stroke: C.green, strokeWidth: 4, roughness: 0.4 }, g);
          }
        };
        const page = (g, cx, cy) => {
          S.path(`M${cx - 26},${cy - 36} H${cx + 14} L${cx + 28},${cy - 22} V${cy + 36} H${cx - 26} Z`, { stroke: C.yellow, strokeWidth: 2.4 }, g);
          [-12, 2, 16].forEach((dy) => S.line(cx - 16, cy + dy, cx + 18, cy + dy, { stroke: C.yellow, strokeWidth: 2, roughness: 0.8 }, g));
        };
        const a = mk(150, 800, 'tool', 'same steps every time', 'green', gear);
        const b = mk(1020, 800, 'skill', 'needs judgment', 'yellow', page);
        tl.add(A.draw(a, { dur: 0.6 }));
        tl.add(A.draw(b, { dur: 0.6 }), '>-0.2');
      },
    ];
  },
});
