Deck.scene({
  title: '9 · Local first',
  notes: [
    'Where does the session run? On your laptop, through a CLI or desktop app, or in the cloud, like a Devin session in its own VM.',
    'Locally you pay for tokens. In the cloud you pay for tokens plus compute: Devin meters agent compute units, which cover planning, browsing, running code and the VM’s own time. Many non-technical folks use cloud sessions as their default tool without realising every session carries that extra meter.',
    'So ask one question before you start: does anyone else need this session? Does my team need to see it, pick it up, or review it while it runs? If not, start locally. Cloud sessions are great when sharing or unattended long-running work is the point, not as the default.',
  ],
  build({ S, C, A }) {
    let laptopLbl;
    return [
      (tl) => {
        const h = S.text(110, 112, 'local first', { size: 62 });
        tl.add(A.write(h, { dur: 0.6 }));

        const lap = S.group();
        S.rrect(300, 320, 360, 230, 16, { stroke: C.blue, strokeWidth: 3, fill: '#1c2a38', fillStyle: 'solid' }, lap);
        S.text(330, 380, '> claude', { size: 26, mono: true, fill: C.blue }, lap);
        S.path('M260,570 H700 L670,600 H290 Z', { stroke: C.blue, strokeWidth: 3 }, lap);
        laptopLbl = S.text(480, 670, 'your laptop', { size: 40, anchor: 'middle', fill: C.blue });
        tl.add(A.draw(lap, { dur: 0.7 }), 0.4);
        tl.add(A.write(laptopLbl), '>');

        const cloud = S.group();
        S.path('M1290,540 Q1230,540 1240,480 Q1250,420 1320,430 Q1340,350 1430,360 Q1510,330 1550,410 Q1640,400 1640,480 Q1650,545 1580,540 Z', { stroke: C.purple, strokeWidth: 3 }, cloud);
        MiniBlock(S, 1380, 450, 120, 50, 'purple', 'VM', cloud, 24);
        const cl = S.text(1440, 670, 'a cloud VM', { size: 40, anchor: 'middle', fill: C.purple });
        tl.add(A.draw(cloud, { dur: 0.8 }), 0.6);
        tl.add(A.write(cl), '>');
      },

      (tl) => {
        const coin = (x, y, p) => S.ellipse(x, y, 44, 26, { stroke: C.yellow, fill: C.yellow, hachureGap: 5 }, p);
        const a = S.group();
        coin(400, 750, a);
        S.text(440, 762, 'tokens', { size: 36 }, a);
        const b = S.group();
        coin(1330, 750, b);
        S.text(1370, 762, 'tokens', { size: 36 }, b);
        const c = S.text(1310, 820, '+ compute (ACUs)', { size: 36, fill: C.red });
        tl.add(A.draw(a, { dur: 0.5 }));
        tl.add(A.draw(b, { dur: 0.5 }), '<');
        tl.add(A.write(c), '>+0.2');

        // a ticking meter on the VM
        const m = S.group();
        S.circle(1600, 470, 56, { stroke: C.red, strokeWidth: 2.6 }, m);
        const hand = S.line(1600, 470, 1600, 450, { stroke: C.red, strokeWidth: 3, roughness: 0.4 }, m);
        tl.add(A.draw(m, { dur: 0.4 }), '<');
        tl.fromTo(hand, { rotation: 0, svgOrigin: '1600 470' }, { rotation: 720, svgOrigin: '1600 470', duration: 2.4, ease: 'none' }, '>');
      },

      (tl) => {
        const q = S.text(960, 390, 'does anyone else\nneed this session?', { size: 42, anchor: 'middle', fill: C.yellow });
        tl.add(A.write(q, { dur: 1.2 }));
        const no = S.arrow([[860, 470], [780, 500], [700, 480]], { stroke: C.green, strokeWidth: 3 });
        const yes = S.arrow([[1060, 470], [1140, 500], [1220, 480]], { stroke: C.dim, strokeWidth: 3 });
        const tn = S.text(800, 560, 'no', { size: 36, anchor: 'middle', fill: C.green });
        const ty = S.text(1120, 560, 'yes', { size: 36, anchor: 'middle', fill: C.dim });
        tl.add(A.draw(no, { dur: 0.4 }), '>');
        tl.add(A.write(tn), '<');
        tl.add(A.draw(yes, { dur: 0.4 }), '>');
        tl.add(A.write(ty), '<');
        const ring = S.ellipse(480, 660, 340, 80, { stroke: C.green, strokeWidth: 3, roughness: 1.6 });
        const st = S.text(480, 900, 'start here', { size: 48, anchor: 'middle', fill: C.green });
        tl.add(A.draw(ring, { dur: 0.5 }), '>+0.2');
        tl.add(A.write(st), '>');
      },
    ];
  },
});
