Deck.scene({
  title: '5 · Session hygiene',
  notes: [
    'So what do we actually do? Four habits: keep the stack small, and keep the top of it stable.',
    '/clear. Starting an unrelated task? Clear the conversation. You keep the system prompt and tools, which are probably still cached, and drop thousands of tokens of irrelevant history that would otherwise be re-read every single turn.',
    '/compact. Same task, but the history is long. Compaction replaces the conversation with a summary. Tip: give it a focus, like “/compact keep the auth bug details”. And do it while the cache is warm: summarising reads the whole conversation once, which is cheap at 0.1× and expensive after the cache expires.',
    'Handoff. Stepping away, or the session is getting huge? Ask the agent to write a handoff document, then start a fresh session that reads it. Much cheaper than resuming a cold 150k-token session, and the new session starts focused.',
    'Set up first. Pick your model, enable the MCP servers and tools you need, then start working. Changing them mid-session breaks the cache from the top. Same for anything that edits the start of the conversation.',
  ],
  build({ S, C, A }) {
    const mb = (x, y, w, h, color, label, p) => {
      const g = S.group(p);
      S.rrect(x, y, w, h, Math.min(10, h / 3), { stroke: C[color], fill: TINT[color], fillStyle: 'solid', strokeWidth: 2.2 }, g);
      if (label) S.text(x + 14, y + h / 2 + 7, label, { size: 20, mono: true, fill: C[color] }, g);
      return g;
    };

    function card(tl, i, title, tcolor, caption) {
      const x0 = 110 + i * 430;
      const sx = x0 + 50, sw = 300;
      const frame = S.group();
      S.rrect(x0, 190, 400, 720, 26, { stroke: C.faint, strokeWidth: 2 }, frame);
      const t = S.text(x0 + 30, 262, title, { size: 40, mono: true, fill: tcolor });
      const base = S.group();
      mb(sx, 310, sw, 50, 'purple', 'system', base);
      mb(sx, 366, sw, 70, 'yellow', 'tools', base);
      const convo = S.group();
      let y = 442;
      [[30, 'blue'], [70, 'orange'], [40, 'orange'], [30, 'blue']].forEach(([h, c]) => {
        mb(sx, y, sw, h, c, null, convo);
        y += h + 6;
      });
      const cap = S.text(x0 + 200, 780, caption, { size: 30, anchor: 'middle' });
      tl.add(A.draw(frame, { dur: 0.5 }));
      tl.add(A.write(t), '<+0.1');
      tl.add(A.draw(base, { dur: 0.4 }), '<+0.1');
      tl.add(A.draw(convo, { dur: 0.4 }), '<+0.1');
      tl.addLabel('act', '>+0.3');
      return { x0, sx, sw, convo, cap };
    }

    return [
      (tl) => {
        const h = S.text(110, 112, 'session hygiene', { size: 62 });
        tl.add(A.write(h, { dur: 0.8 }));
      },

      // /clear
      (tl) => {
        const c = card(tl, 0, '/clear', C.blue, 'new task?\nstart clean');
        tl.to(c.convo, { y: 140, opacity: 0, duration: 0.7, ease: 'power2.in' }, 'act');
        tl.add(A.write(c.cap), '>');
      },

      // /compact
      (tl) => {
        const c = card(tl, 1, '/compact', C.green, 'same task?\nshrink the history');
        tl.fromTo(c.convo, { scaleY: 1, svgOrigin: `${c.sx} 442` }, { scaleY: 0.12, opacity: 0, svgOrigin: `${c.sx} 442`, duration: 0.7, ease: 'power2.inOut' }, 'act');
        const sum = mb(c.sx, 442, c.sw, 36, 'green', 'summary');
        tl.add(A.pop(sum, { origin: '50% 0%' }), '>-0.1');
        tl.add(A.write(c.cap), '>');
      },

      // handoff
      (tl) => {
        const c = card(tl, 2, 'handoff', C.yellow, 'stepping away?\nwrite it down,\nstart fresh');
        tl.to(c.convo, { opacity: 0, duration: 0.5 }, 'act');
        const doc = mb(c.sx, 442, c.sw, 40, 'blue', 'HANDOFF.md');
        tl.add(A.pop(doc, { origin: '50% 0%' }), '>');
        tl.add(A.write(c.cap), '>');
      },

      // set up first
      (tl) => {
        const c = card(tl, 3, 'set up first', C.purple, 'tools & model\nbefore you start');
        const chip = mb(c.sx + 60, 690, 180, 36, 'yellow', '+ new tool');
        tl.add(A.pop(chip), 'act');
        tl.to(chip, { y: -250, duration: 0.8, ease: 'power2.inOut' }, '>+0.1');
        const x = S.group();
        const cx = c.sx + 150, cy = 458;
        S.line(cx - 40, cy - 30, cx + 40, cy + 30, { stroke: C.red, strokeWidth: 5 }, x);
        S.line(cx + 40, cy - 30, cx - 40, cy + 30, { stroke: C.red, strokeWidth: 5 }, x);
        tl.add(A.draw(x, { dur: 0.3 }), '>');
        tl.to(chip, { opacity: 0, duration: 0.4 }, '>+0.2');
        tl.to(x, { opacity: 0, duration: 0.4 }, '<');
        tl.add(A.write(c.cap), '>');
      },
    ];
  },
});
