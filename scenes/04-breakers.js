Deck.scene({
  title: '4 · What breaks the cache',
  notes: [
    'Back to our session, fully cached. The important rule: the cache matches from the top down. The provider compares the new request to the old one starting at the first token, and the cache hit stops at the first difference.',
    'Example one: the system prompt includes today’s date. At midnight it changes from Dec 1 to Dec 2. That one line is at the very top, so everything below it no longer matches. The whole request is new again: ~40k instead of ~3k, about 12× more, and you did nothing.',
    'Next turn it’s cached again. Now example two: you enable a new MCP server or a tool gets loaded mid-session. Tool definitions sit near the top, so everything after them is new. The system prompt and existing tools still match, so it’s a partial hit: ~15k. Other common breakers: switching models (caches are per model), toggling MCP servers or settings, editing or rewinding earlier messages.',
    'Third example, the one people do to save money: switching models mid-session. Caches are per model, so moving a 40k session from Opus to Haiku for a quick question means Haiku reads all 40k from scratch, which can cost more than just asking Opus. Changing the effort or thinking setting does the same: per Anthropic’s docs it’s part of the prompt, so it invalidates the cache too. Pick model and effort at the start; for a cheap side task, use a subagent instead.',
    'So the rule of thumb: appending at the bottom is cheap, that’s how the cache is meant to grow. Changing anything above is a miss from that point down. Which leads to session hygiene.',
  ],
  build({ S, C, A }) {
    const blocks = [
      { label: 'system prompt', k: 10, color: 'purple' },
      { label: 'tool definitions', k: 14, color: 'yellow' },
      { label: 'you: fix the login bug', k: 0.1, color: 'blue' },
      { label: 'agent read auth.ts', k: 5, color: 'orange' },
      { label: 'agent ran the tests', k: 3, color: 'orange' },
      { label: 'you: now add a test', k: 0.1, color: 'blue' },
    ];
    const BX = 1010;
    const SHIFT = 50;
    let st, guts = [], chip, circ, val, sub, rule, lab, knobs;

    const setGut = (tl, idxs, color, at, stagger = 0.12) =>
      idxs.forEach((i, n) => tl.to(guts[i], { attr: { fill: color }, duration: 0.3 }, typeof at === 'number' ? at + n * stagger : `${at}+=${n * stagger}`));

    return [
      // 0 — warm, cached session
      (tl) => {
        const h = S.text(110, 112, 'what breaks the cache', { size: 62 });
        tl.add(A.write(h, { dur: 0.9 }));
        st = Stack(S, { x: 230, y: 175, w: 430, pxPerK: 18, minH: 42, gap: 8, labelSize: 25, blocks });
        st.items.forEach((it, i) => {
          tl.add(A.draw(it.g, { dur: 0.5 }), 0.3 + i * 0.1);
          guts.push(S.el('rect', { x: st.x - 30, y: it.y, width: 14, height: it.h, rx: 5, fill: C.green }, S.layer));
        });
        guts.forEach((g) => tl.add(A.fadeIn(g, 0.3), 0.9));
        chip = S.text(st.x + 16, st.top + 42, 'today: Dec 1', { size: 22, mono: true, fill: C.dim });
        tl.add(A.fadeIn(chip, 0.3), 0.9);

        rule = S.text(BX, 250, 'the cache matches\nfrom the top down', { size: 38, fill: C.dim });
        lab = S.text(BX, 430, 'this turn', { size: 32, fill: C.dim });
        val = S.text(BX, 520, '≈ 3k', { size: 84, fill: C.green });
        sub = S.text(BX, 580, 'cache hit', { size: 34, fill: C.green });
        tl.add(A.write(rule), 1.0);
        tl.add(A.fadeIn(lab), '>');
        tl.add(A.fadeIn(val), '<');
        tl.add(A.fadeIn(sub), '<');
      },

      // 1 — the date changes at midnight
      (tl) => {
        tl.add(A.retext(chip, 'today: Dec 2', { fill: C.red }));
        circ = S.ellipse(st.x + 96, st.top + 34, 230, 56, { stroke: C.red, strokeWidth: 3, roughness: 1.6 });
        tl.add(A.draw(circ, { dur: 0.5 }), '>');
        tl.addLabel('cascade', '>+0.1');
        setGut(tl, guts.map((_, i) => i), C.red, 'cascade');
        tl.add(A.retext(val, '≈ 40k', { fill: C.red }), 'cascade+=0.4');
        tl.add(A.retext(sub, 'cache miss: 12× more', { fill: C.red }), 'cascade+=0.5');
      },

      // 2 — a tool loads mid-session
      (tl) => {
        // next turn rebuilt the cache
        setGut(tl, guts.map((_, i) => i), C.green, 0, 0);
        tl.add(A.fadeOut(circ, 0.3), 0);
        tl.add(A.retext(chip, 'today: Dec 2', { fill: C.dim }), 0);
        tl.add(A.retext(val, '≈ 3k', { fill: C.green }), 0);
        tl.add(A.retext(sub, 'cache hit', { fill: C.green }), 0);

        // everything after the tools slides down to make room
        const below = st.items.slice(2);
        tl.addLabel('ins', 0.9);
        below.forEach((it, n) => {
          tl.to(it.g, { y: SHIFT, duration: 0.6, ease: 'power2.inOut' }, 'ins');
          tl.to(guts[n + 2], { y: SHIFT, duration: 0.6, ease: 'power2.inOut' }, 'ins');
        });
        const y = st.items[2].y;
        const nb = S.group();
        S.rrect(st.x, y, st.w, 42, 14, { stroke: C.yellow, fill: TINT.yellow, fillStyle: 'solid', strokeWidth: 2.4 }, nb);
        S.text(st.x + 16, y + 29, '+ new MCP tool', { size: 25, mono: true, fill: C.yellow }, nb);
        S.text(st.x + st.w - 14, y + 29, '2k', { size: 25, mono: true, fill: C.dim, anchor: 'end' }, nb);
        const ng = S.el('rect', { x: st.x - 30, y, width: 14, height: 42, rx: 5, fill: C.red }, S.layer);
        guts.push(ng);
        tl.add(A.pop(nb, { origin: '0% 50%' }), 'ins+=0.6');
        tl.add(A.fadeIn(ng, 0.3), '<');
        setGut(tl, [2, 3, 4, 5], C.red, 'ins+=0.9');
        tl.add(A.retext(val, '≈ 15k', { fill: C.orange }), 'ins+=1.3');
        tl.add(A.retext(sub, 'only the top stays cached', { fill: C.orange }), 'ins+=1.4');
      },

      // 3 — switching model or effort: nothing matches
      (tl) => {
        setGut(tl, guts.map((_, i) => i), C.green, 0, 0);
        tl.add(A.retext(val, '≈ 3k', { fill: C.green }), 0);
        tl.add(A.retext(sub, 'cache hit', { fill: C.green }), 0);
        knobs = S.group();
        const pill = (y, label, value) => {
          S.text(BX, y + 40, label, { size: 32, fill: C.dim }, knobs);
          S.rrect(BX + 140, y, 220, 58, 29, { stroke: C.purple, fill: TINT.purple, fillStyle: 'solid', strokeWidth: 2.4 }, knobs);
          return S.text(BX + 250, y + 39, value, { size: 30, anchor: 'middle', mono: true, fill: C.purple });
        };
        const mv = pill(700, 'model', 'opus');
        const ev = pill(790, 'effort', 'high');
        knobs.__vals = [mv, ev];
        tl.add(A.fadeIn(knobs, 0.4), 0.4);
        tl.add(A.fadeIn(mv, 0.4), '<');
        tl.add(A.fadeIn(ev, 0.4), '<');
        tl.add(A.retext(mv, 'haiku', { fill: C.orange }), '>+0.4');
        tl.addLabel('wipe', '>');
        setGut(tl, guts.map((_, i) => i), C.red, 'wipe', 0.06);
        tl.add(A.retext(val, '≈ 40k', { fill: C.red }), 'wipe+=0.3');
        tl.add(A.retext(sub, 'each model has its own cache', { fill: C.red }), 'wipe+=0.4');
        tl.add(A.retext(ev, 'low', { fill: C.orange }), 'wipe+=1.4');
        tl.add(A.retext(sub, 'so does each effort level', { fill: C.red }), 'wipe+=1.5');
      },

      // 4 — the rule: append below, don't edit above
      (tl) => {
        const top = st.top;
        const bot = st.items[4].y + st.items[4].h + SHIFT;
        const x = st.x + st.w + 20;
        const br = S.path(
          `M${x},${top} Q${x + 18},${top} ${x + 18},${top + 18} V${(top + bot) / 2 - 18} Q${x + 18},${(top + bot) / 2} ${x + 36},${(top + bot) / 2} Q${x + 18},${(top + bot) / 2} ${x + 18},${(top + bot) / 2 + 18} V${bot - 18} Q${x + 18},${bot} ${x},${bot}`,
          { stroke: C.red, strokeWidth: 3 }
        );
        const t1 = S.text(x + 54, (top + bot) / 2 - 8, 'change up here\n→ miss', { size: 34, fill: C.red });
        const ny = st.items[5].y + st.items[5].h + SHIFT + 8;
        const ghost = S.rrect(st.x, ny, st.w, 42, 14, { stroke: C.green, strokeWidth: 2.4, strokeLineDash: [8, 8] });
        const t2 = S.text(x + 10, ny + 30, '← add down here → hit', { size: 34, fill: C.green });
        [rule, lab, val, sub, knobs, ...knobs.__vals].forEach((t) => tl.add(A.fadeOut(t, 0.3), 0));
        setGut(tl, guts.map((_, i) => i), C.green, 0, 0);
        tl.add(A.draw(br, { dur: 0.5 }), 0.3);
        tl.add(A.write(t1), '>');
        tl.add(A.fadeIn(ghost, 0.4), '>+0.2');
        tl.add(A.write(t2), '>');
      },
    ];
  },
});
