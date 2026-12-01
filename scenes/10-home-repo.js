Deck.scene({
  title: '10 · The home repo',
  notes: [
    'The usual objection: “but I need to work across many repos, that’s why I use cloud sessions.”',
    'The answer is a home repo: one folder that holds everything you work on. Clone your repos into sub-folders by kind: backends, frontends, libs, docs. Start your local session at the root and every repo is in reach.',
    'The key piece is an AGENTS.md at the root: a map. One line per folder and repo saying what it is and how it relates to the others, e.g. “backends/api: Go REST API, owns auth”. The agent reads the map first, then only opens the repo it needs, instead of exploring everything and filling its context.',
  ],
  build({ S, C, A }) {
    let agentsY;
    return [
      (tl) => {
        const h = S.text(110, 112, 'the home repo', { size: 62 });
        tl.add(A.write(h, { dur: 0.6 }));
        const p = S.person(250, 470, 220, C.blue);
        const b = S.group();
        S.rrect(360, 300, 440, 140, 30, { stroke: C.ink, strokeWidth: 2.6 }, b);
        S.path('M420,440 L390,500 L470,440', { stroke: C.ink, strokeWidth: 2.6 }, b);
        S.text(580, 360, 'but I work across\nmany repos!', { size: 36, anchor: 'middle' }, b);
        tl.add(A.draw(p, { dur: 0.6 }), 0.3);
        tl.add(A.draw(b, { dur: 0.6 }), '>');
      },

      (tl) => {
        const X = 960;
        const root = S.text(X, 250, '~/work/', { size: 44, mono: true });
        tl.add(A.write(root));
        const rows = [
          ['AGENTS.md', '', C.yellow],
          ['backends/', 'api · billing · auth', C.ink],
          ['frontends/', 'web · admin', C.ink],
          ['libs/', 'ui-kit · sdk', C.ink],
          ['docs/', 'adrs · runbooks', C.ink],
        ];
        const trunk = S.line(X + 20, 268, X + 20, 268 + rows.length * 72 - 36, { stroke: C.dim, strokeWidth: 2.4 });
        tl.add(A.draw(trunk, { dur: 0.4 }), '>');
        rows.forEach(([name, sub, col], i) => {
          const y = 320 + i * 72;
          if (i === 0) agentsY = y;
          const g = S.group();
          S.line(X + 20, y - 12, X + 56, y - 12, { stroke: C.dim, strokeWidth: 2.4 }, g);
          S.text(X + 70, y, name, { size: 34, mono: true, fill: col }, g);
          if (sub) S.text(X + 380, y, sub, { size: 28, fill: C.dim }, g);
          tl.add(A.draw(g, { dur: 0.35 }), '>');
        });
      },

      (tl) => {
        const ring = S.ellipse(1112, agentsY - 12, 250, 60, { stroke: C.yellow, strokeWidth: 3, roughness: 1.6 });
        tl.add(A.draw(ring, { dur: 0.4 }));
        const arr = S.arrow([[1240, agentsY - 12], [1680, 300], [1760, 520], [1690, 690]], { stroke: C.yellow, strokeWidth: 2.6 });
        tl.add(A.draw(arr, { dur: 0.5 }), '>');

        // a little treasure map
        const paper = S.group();
        S.path('M965,712 Q1100,700 1240,714 T1520,708 T1805,716 Q1795,840 1808,968 Q1660,980 1500,966 T1200,972 T962,964 Q972,840 965,712 Z',
          { stroke: C.yellow, strokeWidth: 2.6, fill: '#2b2516', fillStyle: 'solid', roughness: 1.4 }, paper);
        // compass
        S.circle(1760, 752, 48, { stroke: C.dim, strokeWidth: 2 }, paper);
        S.line(1760, 730, 1760, 774, { stroke: C.dim, strokeWidth: 2 }, paper);
        S.line(1738, 752, 1782, 752, { stroke: C.dim, strokeWidth: 2 }, paper);
        S.text(1760, 722, 'N', { size: 20, anchor: 'middle', fill: C.dim }, paper);
        tl.add(A.draw(paper, { dur: 0.7 }), '>');

        const isles = [
          [1190, 800, 'backends', 'blue'],
          [1390, 905, 'frontends', 'green'],
          [1580, 800, 'libs', 'purple'],
          [1690, 910, 'docs', 'orange'],
        ];
        const start = [1030, 905];
        const star = S.group();
        S.polygon([[1030, 880], [1037, 898], [1056, 899], [1041, 911], [1046, 930], [1030, 919], [1014, 930], [1019, 911], [1004, 899], [1023, 898]],
          { stroke: C.yellow, fill: C.yellow, fillStyle: 'solid', roughness: 0.6 }, star);
        tl.add(A.pop(star), '>');

        // dotted trail, hopping island to island
        const pts = [start, ...isles.map(([x, y]) => [x - 60, y + 10])];
        const d = 'M' + pts.map((p, k) => (k === 0 ? p.join(',') : `Q${(pts[k - 1][0] + p[0]) / 2},${Math.min(pts[k - 1][1], p[1]) - 50} ${p.join(',')}`)).join(' ');
        const guide = S.el('path', { d, fill: 'none', stroke: 'none' }, S.layer);
        const L = guide.getTotalLength();
        const dots = S.group();
        for (let t = 0; t < L; t += 22) {
          const p = guide.getPointAtLength(t);
          S.el('circle', { cx: p.x, cy: p.y, r: 3.2, fill: C.ink, opacity: 0.8 }, dots);
        }
        [...dots.children].forEach((c, k) => tl.fromTo(c, { opacity: 0 }, { opacity: 0.8, duration: 0.05 }, `>-0.035`));

        isles.forEach(([x, y, name, col]) => {
          const g = S.group();
          S.ellipse(x, y, 160, 64, { stroke: C[col], fill: C[col], hachureGap: 7, strokeWidth: 2.2, roughness: 1.6 }, g);
          S.text(x, y - 42, name, { size: 26, anchor: 'middle', fill: C[col] }, g);
          tl.add(A.draw(g, { dur: 0.35 }), '>-0.2');
        });
      },
    ];
  },
});
