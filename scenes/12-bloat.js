Deck.scene({
  title: '12 · Instruction bloat',
  notes: [
    'Run /context in Claude Code before you type anything. This is a realistic breakdown. The GitHub MCP server alone has been measured at roughly 30–50k tokens of tool definitions. Add a couple more servers, a long CLAUDE.md, and 80 installed skills (each skill’s description loads every session, even if the body doesn’t). Nearly half the window is gone, and it’s re-read every turn. And it’s not just tokens: more instructions make the model less likely to follow any single one.',
    'Fixes. Tool search: Claude Code can defer MCP tool definitions and load only the ones it needs (it kicks in automatically once MCP tools pass ~10% of the window). Trim servers to the toolsets you use. Uninstall skills you don’t use. Same work, a quarter of the overhead.',
    'Worse than bloat is rot. Rules that conflict with each other, rules about the old API, workarounds for a model weakness that no longer exists. A stale instruction can be worse than no instruction: the model dutifully follows it.',
    'So when a new model lands, prune. Delete the rules and skills, test the work you care about, and re-add only what is still missing. Reportedly the Claude Code team cut most of its own system prompt for newer models with no measurable drop. Models get better; your instructions should get shorter.',
  ],
  build({ S, C, A }) {
    // a realistic "/context before you type a word" breakdown, drawn to scale in a 200k window
    const WX = 150, WY = 180, WW = 440, WH = 800; // 200k tokens -> 4px per k
    const PX = 4, BX = WX + 20, BW = WW - 40, GAP = 6, MINH = 36;
    const h = (k) => Math.max(MINH, k * PX);
    const B = {
      sys: { label: 'system prompt', k: 3, color: 'purple' },
      built: { label: 'built-in tools', k: 12, color: 'yellow' },
      gh: { label: 'GitHub MCP', k: 42, color: 'red' },
      mcp: { label: '2 more MCP servers', k: 20, color: 'red' },
      md: { label: 'CLAUDE.md', k: 6, color: 'orange' },
      sk: { label: '80 skill descriptions', k: 8, color: 'orange' },
      search: { label: 'MCP via tool search', k: 3, color: 'green' },
      sk2: { label: '15 skills you use', k: 2, color: 'green' },
    };
    const layout = (keys) => {
      let y = WY + 44;
      const pos = {};
      keys.forEach((key) => ((pos[key] = y), (y += h(B[key].k) + GAP)));
      return pos;
    };
    const draw = (key, y) => {
      const b = B[key];
      const g = MiniBlock(S, BX, y, BW, h(b.k), b.color, b.label, null, 22);
      S.text(BX + BW - 14, y + h(b.k) / 2 + 8, `${b.k}k`, { size: 22, mono: true, anchor: 'end', fill: C.dim }, g);
      return g;
    };
    const G = {};
    let total, sub;

    return [
      (tl) => {
        const t = S.text(110, 112, 'instruction bloat', { size: 62 });
        tl.add(A.write(t, { dur: 0.6 }));
        const win = WindowBox(S, WX, WY, WW, WH, 'blue');
        const wl = S.text(WX + WW / 2, WY + WH + 46, '200k context window', { size: 28, anchor: 'middle', fill: C.blue });
        tl.add(A.draw(win, { dur: 0.6 }), 0.3);
        tl.add(A.write(wl), '>');
        const pos = layout(['sys', 'built', 'gh', 'mcp', 'md', 'sk']);
        Object.entries(pos).forEach(([key, y], i) => {
          G[key] = draw(key, y);
          tl.add(A.pop(G[key], { origin: '50% 0%', dur: 0.35 }), i ? '>-0.15' : '>');
        });
        sub = S.text(700, 260, 'before you type a word', { size: 34, fill: C.dim });
        total = S.text(700, 360, '≈ 91k', { size: 96, fill: C.red });
        tl.add(A.write(sub), '>');
        tl.add(A.fadeIn(total, 0.4), '>');
      },

      // tool search + pruning
      (tl) => {
        tl.to([G.gh, G.mcp, G.sk], { opacity: 0, duration: 0.4 });
        const pos = layout(['sys', 'built', 'search', 'md', 'sk2']);
        G.search = draw('search', pos.search);
        G.sk2 = draw('sk2', pos.sk2);
        const oldMd = layout(['sys', 'built', 'gh', 'mcp', 'md']).md;
        tl.to(G.md, { y: pos.md - oldMd, duration: 0.6, ease: 'power2.inOut' }, '>');
        tl.add(A.pop(G.search, { origin: '50% 0%' }), '<+0.2');
        tl.add(A.pop(G.sk2, { origin: '50% 0%' }), '>-0.1');
        tl.add(A.retext(total, '≈ 26k', { fill: C.green }), '>');
      },

      // stale and conflicting rules
      (tl) => {
        tl.add(A.fadeOut(sub, 0.3), 0);
        tl.add(A.fadeOut(total, 0.3), 0);
        const X = 900;
        const card = S.group();
        S.rrect(X, 180, 900, 400, 18, { stroke: C.red, strokeWidth: 2.6, fill: '#2a1c1e', fillStyle: 'solid' }, card);
        S.text(X + 30, 232, 'CLAUDE.md', { size: 30, mono: true, fill: C.red }, card);
        tl.add(A.draw(card, { dur: 0.5 }));
        const rules = ['- always add docstrings', '- never add comments', '- use the v1 API', '- retry flaky tests 3x'];
        const ts = rules.map((r, i) => S.text(X + 40, 300 + i * 66, r, { size: 30, mono: true }));
        ts.forEach((t) => tl.add(A.write(t, { dur: 0.5 }), '>'));
        const conflict = S.path(`M${X + 600},282 Q${X + 650},315 ${X + 600},348`, { stroke: C.red, strokeWidth: 3 });
        const cl = S.text(X + 650, 325, 'conflict', { size: 30, fill: C.red });
        tl.add(A.draw(conflict, { dur: 0.3 }), '>+0.2');
        tl.add(A.write(cl), '>');
        const strikes = S.group();
        S.line(X + 34, 422, X + 380, 418, { stroke: C.dim, strokeWidth: 3 }, strikes);
        S.line(X + 34, 488, X + 470, 484, { stroke: C.dim, strokeWidth: 3 }, strikes);
        const sl = S.text(X + 650, 460, 'stale', { size: 30, fill: C.dim });
        tl.add(A.draw(strikes, { dur: 0.4 }), '>+0.2');
        tl.add(A.write(sl), '>');
      },

      // the pruning loop
      (tl) => {
        const pills = [
          ['new model', 'purple'],
          ['delete', 'red'],
          ['test', 'blue'],
          ['re-add what’s missing', 'green'],
        ];
        const xs = [900, 1110, 1290, 1460];
        const ws = [180, 150, 140, 340];
        const y = 700;
        pills.forEach(([t, c], i) => {
          const g = S.group();
          S.rrect(xs[i], y, ws[i], 64, 32, { stroke: C[c], fill: TINT[c], fillStyle: 'solid', strokeWidth: 2.6 }, g);
          S.text(xs[i] + ws[i] / 2, y + 42, t, { size: 26, anchor: 'middle', fill: C[c] }, g);
          tl.add(A.pop(g), i ? '>' : 0);
          if (i < pills.length - 1) {
            const a = S.arrow([[xs[i] + ws[i] + 2, y + 32], [xs[i + 1] - 4, y + 32]], { stroke: C.dim, strokeWidth: 2.4, head: 12 });
            tl.add(A.draw(a, { dur: 0.2 }), '>');
          }
        });
        const loop = S.arrow([[1630, y + 70], [1500, y + 170], [1000, y + 170], [990, y + 72]], { stroke: C.dim, strokeWidth: 2.4, head: 14 });
        tl.add(A.draw(loop, { dur: 0.6 }), '>');
      },
    ];
  },
});
