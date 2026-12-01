Deck.scene({
  title: '8 · Code mode',
  notes: [
    'Code mode flips it. The tools are presented to the model as functions in an API, so their definitions are tiny. Instead of calling tools one at a time, the model writes one script.',
    'The script runs in a sandbox, a REPL. All three calls happen in there, and the 24k of logs flow between them inside the sandbox. The filtering happens in code, not in the context.',
    'Only the final result comes back into the context: half a k. One model turn instead of three, and nothing to re-read.',
    'Two flavours. Server-side: the MCP server itself exposes just “search” and “execute”. Cloudflare took 2,594 tools, ~1.17M tokens of definitions, down to 2 tools and ~1k tokens. Client-side: the harness does it for every tool you have, MCP servers and built-ins alike, behind one REPL. Claude Code just shipped this as an experimental Code Mode; pi has had it for a while.',
  ],
  build({ S, C, A }) {
    const W = { x: 620, y: 220, w: 380, h: 740 };
    let main, script, box, scriptLines;

    return [
      (tl) => {
        const h = S.text(110, 112, 'code mode', { size: 62 });
        tl.add(A.write(h, { dur: 0.6 }));
        main = S.group();
        const m = ModelIcon(S, 260, 300, 100, main);
        S.text(260, 395, 'model', { size: 32, anchor: 'middle', fill: C.purple }, main);
        WindowBox(S, W.x, W.y, W.w, W.h, 'blue', main);
        S.text(W.x + W.w / 2, W.y + W.h + 50, 'context window', { size: 32, anchor: 'middle', fill: C.blue }, main);
        MiniBlock(S, W.x + 16, W.y + 44, W.w - 32, 60, 'yellow', 'tools as functions', main, 24);
        tl.add(A.draw(main, { dur: 0.7 }), 0.3);

        script = S.group();
        S.rrect(1130, 220, 680, 230, 16, { stroke: C.blue, strokeWidth: 2.6, fill: '#1c2a38', fillStyle: 'solid' }, script);
        scriptLines = [
          'runs = await ci.listRuns()',
          'bad  = runs.filter(r => r.failed)',
          'logs = await ci.getLogs(bad)',
          'return summarize(logs)',
        ].map((l, i) => S.text(1160, 280 + i * 46, l, { size: 24, mono: true, fill: C.ink }, script));
        const arr = S.arrow([[320, 270], [700, 150], [1120, 250]], { stroke: C.purple, strokeWidth: 2.6 });
        tl.add(A.draw(arr, { dur: 0.6 }), '>');
        tl.add(A.draw(script, { dur: 0.5 }), '>');
        tl.to(arr, { opacity: 0, duration: 0.3 }, '>+0.3');
      },

      // script runs in the sandbox; data stays inside
      (tl) => {
        box = S.group();
        S.rrect(1110, 520, 720, 440, 22, { stroke: C.green, strokeWidth: 2.6, strokeLineDash: [10, 10] }, box);
        S.text(1140, 565, '>_ sandbox', { size: 30, mono: true, fill: C.green }, box);
        tl.add(A.fadeIn(box, 0.4));
        tl.to(script, { y: 375, duration: 0.8, ease: 'power2.inOut' }, '>');
        const chips = ['ci.listRuns', 'ci.getLogs', 'ci.getLogs'].map((t, i) => MiniBlock(S, 1150 + i * 225, 880, 205, 50, 'orange', t, null, 22));
        chips.forEach((c, i) => tl.add(A.pop(c), `>-${i ? 0.25 : 0}`));
        // data shuttles between the script and the tools
        [1252, 1477, 1702].forEach((x, i) => {
          const p = S.el('path', { d: `M${x},875 C${x},840 1450,840 1450,800`, fill: 'none', stroke: 'none' }, S.layer);
          tl.add(A.flow(p, { count: 6, gap: 0.1, dur: 0.6, color: C.orange, r: 7 }), i === 0 ? '>' : '<+0.3');
        });
        const stay = S.text(1470, 1005, '24k of logs stay in here', { size: 30, anchor: 'middle', fill: C.green });
        tl.add(A.write(stay), '>');
      },

      // only the result goes back
      (tl) => {
        const res = MiniBlock(S, W.x + 16, W.y + 114, W.w - 32, 40, 'green', 'result: 0.5k', null, 22);
        const p = S.el('path', { d: `M1110,700 C1050,600 1050,${W.y + 140} ${W.x + W.w - 20},${W.y + 134}`, fill: 'none', stroke: 'none' }, S.layer);
        tl.add(A.flow(p, { count: 4, gap: 0.1, dur: 0.7, color: C.green, r: 8 }));
        tl.add(A.pop(res, { origin: '100% 50%' }), '>-0.1');
        const t1 = S.text(150, 600, '1 turn', { size: 44 });
        const t2 = S.text(150, 660, '+0.5k in context', { size: 36, fill: C.green });
        tl.add(A.write(t1), '>');
        tl.add(A.write(t2), '>');
      },

      // two flavours
      (tl) => {
        tl.to(S.layer.querySelectorAll(':scope > *'), { opacity: 0, duration: 0.4 });
        const h = S.text(110, 112, 'two flavours', { size: 62 });
        tl.add(A.write(h, { dur: 0.6 }), '>');

        // server-side: the MCP server exposes two tools
        const sv = S.group();
        S.text(150, 230, 'server-side', { size: 44, fill: C.green }, sv);
        WindowBox(S, 150, 280, 620, 420, 'green', sv);
        MiniBlock(S, 200, 360, 240, 60, 'green', 'search()', sv, 26);
        MiniBlock(S, 480, 360, 240, 60, 'green', 'execute()', sv, 26);
        S.rrect(200, 460, 520, 200, 14, { stroke: C.dim, strokeWidth: 2, strokeLineDash: [8, 8] }, sv);
        S.text(230, 500, 'sandbox', { size: 24, mono: true, fill: C.dim }, sv);
        tl.add(A.fadeIn(sv, 0.5), '>');
        const stat = S.text(150, 780, '2,594 tools → 2', { size: 40, fill: C.yellow });
        const stat2 = S.text(150, 830, '1.17M → ~1k tokens (Cloudflare)', { size: 28, fill: C.dim });
        tl.add(A.write(stat), '>');
        tl.add(A.write(stat2), '>');

        // client-side: the harness wraps every tool
        const cl = S.group();
        S.text(1050, 230, 'client-side', { size: 44, fill: C.blue }, cl);
        S.rrect(1050, 280, 760, 420, 22, { stroke: C.blue, strokeWidth: 2.6, strokeLineDash: [10, 10] }, cl);
        [0, 1, 2].forEach((i) => {
          WindowBox(S, 1090 + i * 180, 330, 150, 150, 'green', cl);
          ToolGrid(S, 1106 + i * 180, 375, 4, 3, 24, 7, 'green', cl);
        });
        ['read', 'edit', 'bash'].forEach((t, i) => MiniBlock(S, 1640, 330 + i * 60, 130, 44, 'yellow', t, cl, 22));
        S.rrect(1090, 560, 680, 100, 16, { stroke: C.blue, fill: '#1c2a38', fillStyle: 'solid', strokeWidth: 2.6 }, cl);
        S.text(1430, 622, '>_ REPL', { size: 28, anchor: 'middle', mono: true, fill: C.blue }, cl);
        tl.add(A.fadeIn(cl, 0.5), '>+0.3');
        const who = S.text(1050, 780, 'Claude Code, pi', { size: 40, fill: C.yellow });
        tl.add(A.write(who), '>');
      },
    ];
  },
});
