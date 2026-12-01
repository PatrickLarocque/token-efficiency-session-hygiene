Deck.scene({
  title: 'About me',
  notes: ['Quick intro: who I am and why I care about this.'],
  build({ S, C, A }) {
    return [
      (tl) => {
        const p = S.person(430, 340, 380, C.blue);
        tl.add(A.draw(p, { dur: 0.8 }), 0.2);

        const name = S.text(760, 400, 'Patrick Larocque', { size: 104 });
        const und = S.curve([[760, 432], [1000, 424], [1300, 436], [1560, 428]], { stroke: C.green, strokeWidth: 5, roughness: 1.6 });
        tl.add(A.write(name, { dur: 1.0 }), 0.4);
        tl.add(A.draw(und, { dur: 0.5 }), '>');

        const rows = [];
        // </> senior software engineer
        const r1 = S.group();
        S.text(800, 552, '</>', { size: 40, mono: true, anchor: 'middle', fill: C.yellow }, r1);
        S.text(870, 555, 'Senior Software Engineer', { size: 48 }, r1);
        rows.push(r1);
        // git branch: open source
        const r2 = S.group();
        S.circle(785, 620, 20, { stroke: C.green, strokeWidth: 2.6 }, r2);
        S.circle(785, 680, 20, { stroke: C.green, strokeWidth: 2.6 }, r2);
        S.circle(820, 640, 20, { stroke: C.green, strokeWidth: 2.6 }, r2);
        S.line(785, 630, 785, 670, { stroke: C.green, strokeWidth: 2.6 }, r2);
        S.path('M785,664 Q790,644 812,646', { stroke: C.green, strokeWidth: 2.6 }, r2);
        S.text(870, 665, 'open source contributor', { size: 48 }, r2);
        rows.push(r2);
        // star: advent of code
        const r3 = S.group();
        S.polygon([[800, 736], [808, 756], [829, 757], [813, 770], [818, 791], [800, 779], [782, 791], [787, 770], [771, 757], [792, 756]],
          { stroke: C.yellow, fill: C.yellow, fillStyle: 'solid', roughness: 0.6 }, r3);
        S.text(870, 778, 'organizing Intact’s Advent of Code', { size: 48 }, r3);
        rows.push(r3);

        rows.forEach((r) => tl.add(A.draw(r, { dur: 0.6 }), '>-0.1'));
      },
    ];
  },
});
