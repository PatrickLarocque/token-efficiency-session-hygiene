Deck.scene({
  title: 'Thanks',
  notes: ['Thank you! Questions?'],
  build({ S, C, A }) {
    return [
      (tl) => {
        const t = S.text(960, 400, 'thank you!', { size: 150, anchor: 'middle' });
        const und = S.curve([[640, 440], [860, 430], [1080, 442], [1290, 434]], { stroke: C.green, strokeWidth: 5, roughness: 1.6 });
        const q = S.text(960, 570, 'questions?', { size: 80, anchor: 'middle', fill: C.yellow });
        tl.add(A.write(t, { dur: 1.0 }), 0.2);
        tl.add(A.draw(und, { dur: 0.5 }), '>');
        tl.add(A.write(q, { dur: 0.8 }), '>');

        // the audience
        const crowd = S.group();
        for (let i = 0; i < 12; i++) {
          const x = 410 + i * 100 + (i % 2) * 10;
          const y = 700 + (i % 2) * 40;
          S.person(x, y, 110, C.blue, crowd);
        }
        tl.add(A.draw(crowd, { dur: 0.8 }), '>-0.2');

        // a few raised hands: tiny question marks over some heads
        [2, 5, 9].forEach((i, n) => {
          const x = 410 + i * 100 + (i % 2) * 10;
          const y = 690 + (i % 2) * 40;
          const m = S.text(x, y - 10, '?', { size: 44, anchor: 'middle', fill: C.yellow });
          tl.add(A.pop(m), n ? '>-0.1' : '>');
        });

        // bubbles callback from the title
        const bubbles = S.group();
        [[1700, 880, 110], [1800, 780, 64], [1640, 790, 46]].forEach(([x, y, d]) => {
          S.circle(x, y, d, { stroke: C.blue, strokeWidth: 2.4 }, bubbles);
          S.path(`M${x - d * 0.3},${y - d * 0.15} Q${x - d * 0.25},${y - d * 0.3} ${x - d * 0.1},${y - d * 0.33}`, { stroke: C.ink, strokeWidth: 2, roughness: 0.5 }, bubbles);
        });
        tl.add(A.draw(bubbles, { dur: 0.6 }), 1.4);
      },
    ];
  },
});
