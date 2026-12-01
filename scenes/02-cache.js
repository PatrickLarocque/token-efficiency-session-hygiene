Deck.scene({
  title: '2 · The prompt cache',
  notes: [
    'What the model reads. Before you type a word there are ~24k tokens: the system prompt and every tool definition. These are re-read on every request.',
    'Turn 1: you ask for a fix. The whole thing is new to the provider, so nothing is cached. You pay full price, plus ~25% to write it into the cache. The first turn is actually slightly MORE expensive than no cache.',
    'Turn 2: the agent reads auth.ts, 5k tokens. Everything above it is identical to last time, so it is a cache hit at ~10% price. Only the file is new. Already ~3× cheaper.',
    'Turn 3: test output, 3k more. The cached share keeps growing, so the savings grow: ~5× cheaper.',
    'Turn 4: a tiny follow-up. Almost everything is cached, the new part is tiny: ~10× cheaper. Rule of thumb: bill ≈ 0.1 × cached + 1.25 × new. And on a cache miss everything becomes “new”, so you pay 1.25× on all of it, worse than no cache at all. Next: when does that happen?',
  ],
  build({ S, C, A }) {
    const turns = [
      { label: 'you: fix the login bug', k: 0.1, color: 'blue' },
      { label: 'agent read auth.ts', k: 5, color: 'orange' },
      { label: 'agent ran the tests', k: 3, color: 'orange' },
      { label: 'you: now add a test', k: 0.1, color: 'blue' },
    ];
    const BX = 1010, P = 22, P2 = 17, VX = 1400;
    const state = { cached: 0, nw: 0 };
    let st, head, gutters = [], ui = {};
    let acc = 24; // tokens sent so far (system + tools), tracked at build time

    // hatch patterns for the animated (non-rough) bars
    const defs = S.layer.ownerSVGElement.querySelector('defs');
    [['green', C.green], ['orange', C.orange], ['ink', C.dim]].forEach(([n, c]) => {
      if (defs.querySelector('#hatch-' + n)) return;
      const p = S.el('pattern', { id: 'hatch-' + n, width: 9, height: 9, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(-45)' }, defs);
      S.el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: c, 'stroke-width': 3 }, p);
    });
    const bar = (y, h, n, c) => S.el('rect', { x: BX, y, width: 0, height: h, rx: 6, fill: `url(#hatch-${n})`, stroke: c, 'stroke-width': 2.4 }, S.layer);

    const fmt = (k) => (k === 0 ? '0' : k < 1 ? k.toFixed(1) + 'k' : k.toFixed(1).replace('.0', '') + 'k');
    function render() {
      const { cached, nw } = state;
      const total = cached + nw;
      ui.total.textContent = fmt(total);
      ui.cached.textContent = fmt(cached);
      ui.nw.textContent = fmt(nw);
      ui.bC.setAttribute('width', cached * P);
      ui.bN.setAttribute('x', BX + cached * P);
      ui.bN.setAttribute('width', Math.max(nw > 0 ? 5 : 0, nw * P));
      ui.noC.setAttribute('width', total * P2);
      ui.withC.setAttribute('width', (0.1 * cached + 1.25 * nw) * P2);
      ui.noC.setAttribute('x', BX + 210);
      ui.withC.setAttribute('x', BX + 210);
    }
    const tweenTo = (cached, nw, dur) => gsap.timeline().to(state, { cached, nw, duration: dur, ease: 'power1.inOut', onUpdate: render, lazy: false });

    /** one request: previous blocks flip to cached, new block appended, read-head sweeps, numbers update */
    function turn(tl, i, verdict, vColor) {
      const mkGut = (it) => S.el('rect', { x: st.x - 30, y: it.y, width: 14, height: it.h, rx: 5, fill: C.orange }, S.layer);
      gutters.forEach((g) => tl.to(g, { attr: { fill: C.green }, duration: 0.4 }, 0));
      if (i === 0) st.items.forEach((it) => { const g = mkGut(it); tl.add(A.fadeIn(g, 0.3), 0); gutters.push(g); });
      const it = st.add(turns[i]);
      const gut = mkGut(it);
      tl.add(A.pop(it.g, { origin: '50% 0%' }), 0);
      tl.add(A.fadeIn(gut, 0.3), '<');
      gutters.push(gut);
      const prevCached = i === 0 ? 0 : acc;
      acc += turns[i].k;
      const segs = i === 0 ? [[st.items.length - 1, 1.6]] : [[st.items.length - 2, 0.35], [st.items.length - 1, 0.9]];
      tl.add(st.sweep(head, segs), '>+0.1');
      tl.add(tweenTo(prevCached, acc - prevCached, 0.8), '<+0.2');
      tl.add(A.retext(ui.verdict, verdict, { fill: vColor }), '>');
    }

    return [
      // 0 — the fixed prefix, to scale
      (tl) => {
        const h = S.text(110, 112, 'what the model reads', { size: 62 });
        tl.add(A.write(h, { dur: 1.0 }));
        st = Stack(S, {
          x: 230, y: 175, w: 430, pxPerK: 18, minH: 42, gap: 8, labelSize: 25,
          blocks: [
            { label: 'system prompt', k: 10, color: 'purple' },
            { label: 'tool definitions', k: 14, color: 'yellow' },
          ],
        });
        st.items.forEach((it, i) => tl.add(A.draw(it.g, { dur: 0.6 }), 0.4 + i * 0.25));
        head = st.readHead();
        const n = S.text(st.x + st.w + 40, 330, '24k tokens\nbefore you\ntype a word', { size: 34, fill: C.dim });
        tl.add(A.write(n), '>');

        // right panel
        const p = S.group();
        S.text(BX, 250, 'this request', { size: 44 }, p);
        S.text(BX, 330, 'total', { size: 32, fill: C.ink }, p);
        S.text(BX, 382, 'cached', { size: 32, fill: C.green }, p);
        S.text(BX, 434, 'new', { size: 32, fill: C.orange }, p);
        ui.total = S.text(VX, 330, '0', { size: 32, mono: true, anchor: 'end' });
        ui.cached = S.text(VX, 382, '0', { size: 32, mono: true, anchor: 'end', fill: C.green });
        ui.nw = S.text(VX, 434, '0', { size: 32, mono: true, anchor: 'end', fill: C.orange });
        [ui.total, ui.cached, ui.nw].forEach((t) => tl.add(A.fadeIn(t, 0.4), 1.2));
        S.text(BX, 625, 'no cache', { size: 30, fill: C.dim }, p);
        S.text(BX, 685, 'with cache', { size: 30, fill: C.green }, p);
        ui.bC = bar(462, 40, 'green', C.green);
        ui.bN = bar(462, 40, 'orange', C.orange);
        ui.noC = bar(599, 36, 'ink', C.dim);
        ui.withC = bar(659, 36, 'green', C.green);
        S.text(BX, 565, 'the bill', { size: 36 }, p);
        ui.verdict = S.text(BX, 790, '', { size: 52, fill: C.yellow });
        render();
        tl.add(A.draw(p, { dur: 0.6 }), 0.8);
      },

      (tl) => turn(tl, 0, 'first turn: nothing cached yet', C.red),
      (tl) => turn(tl, 1, '≈ 3× cheaper', C.yellow),
      (tl) => turn(tl, 2, '≈ 5× cheaper', C.yellow),
      (tl) => turn(tl, 3, '≈ 10× cheaper', C.yellow),
    ];
  },
});
