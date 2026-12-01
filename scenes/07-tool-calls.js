Deck.scene({
  title: '7 · How tool calls fill the context',
  notes: [
    'Before code mode, how normal tool calling works. The model, its context window, and an MCP server with a pile of tools.',
    'First cost: every tool’s definition, its name, description and JSON schema, sits in the context and is re-read every turn, whether you use the tool or not. Extreme example: Cloudflare’s API as plain MCP tools would be 2,594 tools and ~1.17M tokens of definitions, nearly 6× a 200k window.',
    'Second cost: the model calls one tool at a time, and every result comes back through the context. List the CI runs: 8k of results. Get logs for one: another 8k. Get logs for the next: another 8k. Each call is a full model turn, and every result stays there, re-read on every turn after it, even though the model only needed a couple of lines from each.',
  ],
  build({ S, C, A }) {
    const W = { x: 620, y: 220, w: 380, h: 740 };
    let grid, turns, ctx, head;
    const slots = [];

    return [
      (tl) => {
        const h = S.text(110, 112, 'how tool calls fill the context', { size: 62 });
        tl.add(A.write(h, { dur: 0.9 }));
        const m = ModelIcon(S, 260, 300, 100);
        const ml = S.text(260, 395, 'model', { size: 32, anchor: 'middle', fill: C.purple });
        const win = WindowBox(S, W.x, W.y, W.w, W.h, 'blue');
        const wl = S.text(W.x + W.w / 2, W.y + W.h + 50, 'context window', { size: 32, anchor: 'middle', fill: C.blue });
        const srv = WindowBox(S, 1350, 260, 440, 500, 'green');
        grid = ToolGrid(S, 1368, 323, 8, 8, 40, 12, 'green');
        const sl = S.text(1570, 820, 'MCP server', { size: 32, anchor: 'middle', fill: C.green });
        tl.add(A.draw(m, { dur: 0.5 }), 0.3);
        tl.add(A.write(ml), '>');
        tl.add(A.draw(win, { dur: 0.6 }), 0.5);
        tl.add(A.write(wl), '>');
        tl.add(A.draw(srv, { dur: 0.6 }), 0.7);
        tl.fromTo(grid.cells.map((c) => c.n), { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.008 }, '>');
        tl.add(A.write(sl), '>');
      },

      // tool definitions pour into the window
      (tl) => {
        const flyers = grid.cells.filter((_, i) => i % 5 === 0).map((c) => {
          const n = S.el('rect', { x: c.x, y: c.y, width: 40, height: 40, rx: 4, fill: C.yellow, opacity: 0 }, S.layer);
          return { n, c };
        });
        flyers.forEach(({ n, c }, i) => {
          const tx = W.x + 40 + (i % 7) * 44 - c.x;
          const ty = W.y + 60 + Math.floor(i / 7) * 30 - c.y;
          tl.fromTo(n, { opacity: 0, x: 0, y: 0 }, { opacity: 0.9, x: tx, y: ty, duration: 0.6, ease: 'power2.inOut' }, i * 0.04);
        });
        const defs = MiniBlock(S, W.x + 16, W.y + 44, W.w - 32, 250, 'yellow', 'tool definitions', null, 26);
        tl.add(A.fadeIn(defs, 0.4), '>-0.1');
        flyers.forEach(({ n }) => tl.to(n, { opacity: 0, duration: 0.3 }, '<'));
        slots.push(W.y + 44 + 250 + 10);
      },

      // three calls, three results, three re-reads
      (tl) => {
        turns = S.text(150, 600, '', { size: 44 });
        ctx = S.text(150, 660, '', { size: 36, fill: C.orange });
        head = S.group(S.layer, { opacity: 0 });
        S.line(W.x + 6, W.y + 40, W.x + W.w - 6, W.y + 40, { stroke: C.yellow, strokeWidth: 5, roughness: 0.6 }, head);
        const picks = [10, 27, 45];
        const names = ['list_runs', 'get_logs', 'get_logs'];
        let y = slots[0];
        picks.forEach((ci, i) => {
          const c = grid.cells[ci];
          const at = i === 0 ? 0 : '>+0.2';
          // call: the model reaches out to one tool
          const call = S.arrow([[310, 300], [800, 160], [c.x + 20, c.y - 4]], { stroke: C.purple, strokeWidth: 2.4, head: 14 });
          tl.add(A.draw(call, { dur: 0.5 }), at);
          tl.to(c.n, { attr: { fill: C.orange }, duration: 0.2 }, '>');
          // result: lands in the context window
          const res = MiniBlock(S, W.x + 16, y, W.w - 32, 120, 'orange', `${names[i]}: 8k`, null, 24);
          const fly = gsap.timeline();
          fly.fromTo(res, { x: c.x - W.x, y: c.y - y, opacity: 0, scale: 0.3, transformOrigin: '50% 50%' }, { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'power2.inOut' });
          tl.add(fly, '>');
          tl.to(call, { opacity: 0, duration: 0.3 }, '<');
          y += 130;
          // re-read the whole window
          const bottom = y - W.y - 40;
          tl.set(head, { opacity: 1, y: 0 }, '>');
          tl.to(head, { y: bottom, duration: 0.7, ease: 'none' }, '>');
          tl.to(head, { opacity: 0, duration: 0.2 }, '>');
          tl.add(A.retext(turns, `${i + 1} turn${i ? 's' : ''}`), '<');
          tl.add(A.retext(ctx, `+${8 * (i + 1)}k in context`, { fill: C.orange }), '<');
        });
      },
    ];
  },
});
