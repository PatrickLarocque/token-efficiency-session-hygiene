/* A vertical context "stack": blocks drawn roughly to scale by token count, top = start of the prompt.
   Shared by the cache scenes. */
(function () {
  const TINT = {
    purple: '#2a2238',
    yellow: '#332d1a',
    blue: '#1c2a38',
    green: '#1c2e24',
    orange: '#33261a',
    red: '#341d20',
    dim: '#23282d',
  };

  function fmtK(k) {
    return k >= 1 ? `${Math.round(k)}k` : `${k}k`;
  }

  /**
   * opts: { x, y, w, pxPerK, minH = 30, gap = 6, blocks: [{ label, k, color }] }
   * color is a key of S.C (purple, yellow, blue, green, orange, dim).
   */
  function Stack(S, opts) {
    const o = Object.assign({ minH: 30, gap: 6 }, opts);
    const items = [];
    let cursor = o.y;

    function add(def) {
      const h = Math.max(o.minH, def.k * o.pxPerK);
      const y = cursor;
      cursor += h + o.gap;
      const g = S.group();
      const col = S.C[def.color];
      S.rrect(o.x, y, o.w, h, Math.min(14, h / 3), { stroke: col, fill: TINT[def.color], fillStyle: 'solid', strokeWidth: 2.4 }, g);
      const lines = def.label.split('\n');
      const lh = 26;
      const ty = y + h / 2 + 8 - ((lines.length - 1) * lh) / 2;
      S.text(o.x + 16, ty, def.label, { size: o.labelSize || 21, mono: true, fill: col, lineHeight: 1.2 }, g);
      S.text(o.x + o.w - 14, y + h / 2 + 8, fmtK(def.k), { size: o.labelSize || 21, mono: true, fill: S.C.dim, anchor: 'end' }, g);
      const item = { g, x: o.x, y, w: o.w, h, def };
      items.push(item);
      return item;
    }

    o.blocks.forEach(add);

    return {
      items,
      add,
      get bottom() {
        return cursor - o.gap;
      },
      top: o.y,
      x: o.x,
      w: o.w,
      /** green hatch over items [0, n) */
      cacheOverlay(n) {
        const g = S.group();
        items.slice(0, n).forEach((it) =>
          S.rrect(it.x + 4, it.y + 3, it.w - 8, it.h - 6, Math.min(10, it.h / 3), { stroke: 'none', fill: S.C.green, hachureGap: 10, fillWeight: 2 }, g)
        );
        g.setAttribute('opacity', 0.5);
        return g;
      },
      /** horizontal yellow read-head; returns group positioned at the top (translate y to move) */
      readHead() {
        const g = S.group(S.layer, { opacity: 0 });
        S.line(o.x - 18, o.y - 4, o.x + o.w + 12, o.y - 4, { stroke: S.C.yellow, strokeWidth: 5, roughness: 0.6 }, g);
        S.polygon([[o.x - 34, o.y - 16], [o.x - 34, o.y + 8], [o.x - 16, o.y - 4]], { stroke: S.C.yellow, fill: S.C.yellow, fillStyle: 'solid' }, g);
        return g;
      },
      /** read-head sweep: segments [[itemIndex, seconds], ...] (moves to the bottom of that item) */
      sweep(head, segs) {
        const tl = gsap.timeline();
        tl.set(head, { opacity: 1, y: 0 });
        segs.forEach(([i, d]) => {
          const it = items[i];
          tl.to(head, { y: it.y + it.h + 6 - o.y, duration: d, ease: 'none' });
        });
        tl.to(head, { opacity: 0, duration: 0.25 });
        return tl;
      },
      /** curly brace to the right of items [a..b] */
      brace(a, b, color, dx = 22) {
        const y0 = items[a].y;
        const y1 = items[b].y + items[b].h;
        const x = o.x + o.w + dx;
        const m = (y0 + y1) / 2;
        return S.path(
          `M${x},${y0} Q${x + 18},${y0} ${x + 18},${y0 + 18} V${m - 18} Q${x + 18},${m} ${x + 36},${m} Q${x + 18},${m} ${x + 18},${m + 18} V${y1 - 18} Q${x + 18},${y1} ${x},${y1}`,
          { stroke: color, strokeWidth: 3 }
        );
      },
    };
  }


  /** small labelled block, used by diagram scenes */
  function MiniBlock(S, x, y, w, h, color, label, parent, size = 20) {
    const g = S.group(parent);
    S.rrect(x, y, w, h, Math.min(10, h / 3), { stroke: S.C[color], fill: TINT[color], fillStyle: 'solid', strokeWidth: 2.2 }, g);
    if (label) S.text(x + 14, y + h / 2 + size * 0.35, label, { size, mono: true, fill: S.C[color] }, g);
    return g;
  }
  window.MiniBlock = MiniBlock;
  window.Stack = Stack;
  window.TINT = TINT;
})();
