Deck.scene({
  title: 'Title',
  notes: [
    'Welcome. This talk is about getting more out of the same token budget — and it mostly comes down to understanding one thing: what the model actually reads every time you hit enter.',
  ],
  build({ S, C, A }) {
    return [
      (tl) => {
        const t1 = S.text(960, 410, 'Token Efficiency', { size: 132, anchor: 'middle' });
        const t2 = S.text(960, 560, '& Session Hygiene', { size: 132, anchor: 'middle', fill: C.green });
        const und = S.curve(
          [[560, 600], [760, 592], [1000, 604], [1240, 594], [1380, 598]],
          { stroke: C.green, strokeWidth: 5, roughness: 1.6 }
        );
        const sub = S.text(960, 700, 'or: why your agent keeps re-reading the whole group chat', {
          size: 42,
          anchor: 'middle',
          fill: C.dim,
        });

        // coin stack (tokens) on the left
        const coins = S.group();
        for (let i = 0; i < 4; i++) {
          const y = 860 - i * 26;
          S.ellipse(250, y, 150, 50, { stroke: C.yellow, fill: C.yellow, fillStyle: 'hachure', hachureGap: 9 }, coins);
        }

        // soap bubbles (hygiene) on the right
        const bubbles = S.group();
        [[1700, 880, 110], [1800, 780, 64], [1640, 790, 46], [1770, 690, 32]].forEach(([x, y, d]) => {
          S.circle(x, y, d, { stroke: C.blue, strokeWidth: 2.4 }, bubbles);
          S.path(`M${x - d * 0.3},${y - d * 0.15} Q${x - d * 0.25},${y - d * 0.3} ${x - d * 0.1},${y - d * 0.33}`, { stroke: C.ink, strokeWidth: 2, roughness: 0.5 }, bubbles);
        });

        tl.add(A.write(t1, { dur: 1.0 }));
        tl.add(A.write(t2, { dur: 1.1 }), '-=0.2');
        tl.add(A.draw(und, { dur: 0.6 }), '-=0.1');
        tl.add(A.write(sub, { dur: 1.2 }), '-=0.1');
        tl.add(A.draw(coins, { dur: 0.6 }), 0.8);
        tl.add(A.draw(bubbles, { dur: 0.8 }), 1.4);
      },
    ];
  },
});
