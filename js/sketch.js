/* Hand-drawn primitives (rough.js) + draw-on animation helpers (GSAP).
   Everything lives on a 1920x1080 SVG stage. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';

  const C = {
    bg: '#121416',
    panel: '#1a1e22',
    ink: '#ebe7df',
    dim: '#8a9199',
    faint: '#3b4249',
    blue: '#6cb6f5',
    green: '#72d88a',
    orange: '#f5a04a',
    red: '#f2777a',
    yellow: '#f5d061',
    purple: '#b79cf2',
  };

  const HAND = 'Excalifont, "Comic Shanns", cursive';
  const MONO = '"Comic Shanns", Excalifont, monospace';

  function el(tag, attrs = {}, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  let clipSeq = 0;
  function defs(svg) {
    return svg.querySelector('defs') || el('defs', {}, svg);
  }

  function rrectPath(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    return `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y} Z`;
  }

  /** Factory bound to one scene layer. Seeds restart per build so a rebuilt scene looks identical. */
  function Sketch(layer) {
    const svg = layer.ownerSVGElement;
    const rc = rough.svg(svg);
    let seed = 7;
    const opt = (o = {}) =>
      Object.assign(
        {
          stroke: C.ink,
          strokeWidth: 2.6,
          roughness: 1.1,
          bowing: 0.9,
          seed: seed++,
          fillStyle: 'hachure',
          hachureGap: 7,
          fillWeight: 1.6,
          hachureAngle: -41,
          disableMultiStroke: false,
        },
        o
      );
    const put = (node, parent) => ((parent || layer).appendChild(node), node);

    const S = {
      C,
      HAND,
      MONO,
      layer,
      el,
      group(parent, attrs = {}) {
        return el('g', attrs, parent || layer);
      },
      rect: (x, y, w, h, o, p) => put(rc.rectangle(x, y, w, h, opt(o)), p),
      rrect: (x, y, w, h, r, o, p) => put(rc.path(rrectPath(x, y, w, h, r), opt(o)), p),
      circle: (cx, cy, d, o, p) => put(rc.circle(cx, cy, d, opt(o)), p),
      ellipse: (cx, cy, w, h, o, p) => put(rc.ellipse(cx, cy, w, h, opt(o)), p),
      line: (x1, y1, x2, y2, o, p) => put(rc.line(x1, y1, x2, y2, opt(o)), p),
      curve: (pts, o, p) => put(rc.curve(pts, opt(o)), p),
      path: (d, o, p) => put(rc.path(d, opt(o)), p),
      polygon: (pts, o, p) => put(rc.polygon(pts, opt(o)), p),

      /** Curvy arrow through points, with a hand-drawn head. */
      arrow(pts, o = {}, p) {
        const g = el('g', {}, p || layer);
        const oo = Object.assign({ stroke: C.ink, strokeWidth: 3 }, o);
        if (pts.length === 2) put(rc.line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], opt(oo)), g);
        else put(rc.curve(pts, opt(oo)), g);
        const [x2, y2] = pts[pts.length - 1];
        const [x1, y1] = pts[pts.length - 2];
        const a = Math.atan2(y2 - y1, x2 - x1);
        const L = o.head || 22;
        for (const s of [-1, 1]) {
          const b = a + Math.PI + s * 0.5;
          put(rc.line(x2, y2, x2 + L * Math.cos(b), y2 + L * Math.sin(b), opt(Object.assign({}, oo, { roughness: 0.8 }))), g);
        }
        return g;
      },

      /** Handwritten text. Multi-line with \n. */
      text(x, y, str, o = {}, p) {
        const t = el(
          'text',
          {
            x,
            y,
            fill: o.fill || C.ink,
            'font-family': o.mono ? MONO : HAND,
            'font-size': o.size || 40,
            'text-anchor': o.anchor || 'start',
          },
          p || layer
        );
        if (o.opacity != null) t.setAttribute('opacity', o.opacity);
        const lines = String(str).split('\n');
        lines.forEach((ln, i) => {
          const ts = el('tspan', { x, dy: i === 0 ? 0 : (o.lineHeight || 1.25) + 'em' }, t);
          ts.textContent = ln;
        });
        return t;
      },

      /** Little person icon like the reference: round head + rounded shoulders. */
      person(cx, top, h, color = C.blue, p) {
        const g = el('g', {}, p || layer);
        const r = h * 0.2;
        put(rc.circle(cx, top + r, r * 2, opt({ stroke: color, strokeWidth: 3 })), g);
        const y1 = top + h * 0.5;
        const w = h * 0.36;
        put(
          rc.path(`M${cx - w},${top + h} Q${cx - w},${y1} ${cx},${y1} Q${cx + w},${y1} ${cx + w},${top + h} Z`, opt({ stroke: color, strokeWidth: 3 })),
          g
        );
        return g;
      },

      /** Arc path (plain SVG, used for timers). Angles in degrees, 0 = 12 o'clock. */
      arcD(cx, cy, r, a0, a1) {
        const rad = (a) => ((a - 90) * Math.PI) / 180;
        const p0 = [cx + r * Math.cos(rad(a0)), cy + r * Math.sin(rad(a0))];
        const p1 = [cx + r * Math.cos(rad(a1)), cy + r * Math.sin(rad(a1))];
        const large = a1 - a0 > 180 ? 1 : 0;
        if (a1 - a0 <= 0.01) return `M${p0[0]},${p0[1]}`;
        return `M${p0[0]},${p0[1]} A${r},${r} 0 ${large} 1 ${p1[0]},${p1[1]}`;
      },
    };
    return S;
  }

  /* ---------- animation helpers: each returns a gsap timeline ---------- */

  function pathsOf(node) {
    const list = node.tagName === 'path' ? [node] : [];
    return list.concat([...node.querySelectorAll('path')]);
  }

  /** Draw strokes on like a pen; fades fills in; writes any text inside. */
  function draw(node, o = {}) {
    const dur = o.dur ?? 0.8;
    const tl = gsap.timeline();
    pathsOf(node).forEach((p) => {
      const stroke = p.getAttribute('stroke');
      if (stroke && stroke !== 'none') {
        const L = p.getTotalLength() + 4;
        p.style.strokeDasharray = `${L} ${L}`;
        tl.fromTo(p, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: dur, ease: o.ease || 'power1.inOut' }, 0);
      } else {
        tl.fromTo(p, { opacity: 0 }, { opacity: 1, duration: dur * 0.6 }, dur * 0.4);
      }
    });
    node.querySelectorAll && node.querySelectorAll('text').forEach((t) => tl.add(write(t, { dur: o.textDur }), dur * 0.3));
    return tl;
  }

  /** Left-to-right wipe, like writing by hand. */
  function write(t, o = {}) {
    const bb = t.getBBox();
    const id = 'wclip' + clipSeq++;
    const cp = el('clipPath', { id }, defs(t.ownerSVGElement));
    const r = el('rect', { x: bb.x - 12, y: bb.y - 14, width: 0, height: bb.height + 28 }, cp);
    t.setAttribute('clip-path', `url(#${id})`);
    const chars = (t.textContent || '').length;
    const dur = o.dur ?? Math.min(1.8, 0.25 + chars * 0.035);
    return gsap.timeline().fromTo(r, { attr: { width: 0 } }, { attr: { width: bb.width + 24 }, duration: dur, ease: 'none' });
  }

  function pop(node, o = {}) {
    return gsap.timeline().fromTo(
      node,
      { scale: 0, opacity: 0, transformOrigin: o.origin || '50% 50%' },
      { scale: 1, opacity: 1, duration: o.dur ?? 0.45, ease: o.ease || 'back.out(2.2)' }
    );
  }

  function fadeIn(node, dur = 0.4) {
    return gsap.timeline().fromTo(node, { opacity: 0 }, { opacity: 1, duration: dur });
  }
  function fadeOut(node, dur = 0.4) {
    return gsap.timeline().to(node, { opacity: 0, duration: dur });
  }

  /** Dots travelling along a path element (like the orange token stream in the reference). */
  function flow(pathEl, o = {}) {
    const count = o.count ?? 5;
    const dur = o.dur ?? 0.9;
    const gap = o.gap ?? 0.16;
    const parent = o.parent || pathEl.parentNode;
    const L = pathEl.getTotalLength();
    const tl = gsap.timeline();
    for (let i = 0; i < count; i++) {
      const pt0 = pathEl.getPointAtLength(0);
      const c = el('circle', { cx: pt0.x, cy: pt0.y, r: o.r ?? 9, fill: o.color || C.orange, opacity: 0 }, parent);
      const prox = { t: 0 };
      tl.fromTo(
        prox,
        { t: 0 },
        {
          t: 1,
          duration: dur,
          ease: 'power1.inOut',
          onStart: () => c.setAttribute('opacity', 1),
          onUpdate: () => {
            const p = pathEl.getPointAtLength(prox.t * L);
            c.setAttribute('cx', p.x);
            c.setAttribute('cy', p.y);
          },
          onComplete: () => c.setAttribute('opacity', 0),
        },
        i * gap
      );
    }
    return tl;
  }

  /** Tween a number into a text node's content. */
  function count(textNode, from, to, o = {}) {
    const prox = { v: from };
    const fmt = o.fmt || ((v) => Math.round(v));
    return gsap.timeline().fromTo(
      prox,
      { v: from },
      {
        v: to,
        duration: o.dur ?? 0.6,
        ease: o.ease || 'power1.out',
        onUpdate: () => (textNode.textContent = fmt(prox.v)),
      }
    );
  }

  /** Replace the text in a node with a quick wipe out/in. */
  function retext(textNode, str, o = {}) {
    const tl = gsap.timeline();
    tl.to(textNode, { opacity: 0, duration: 0.15 });
    tl.call(() => {
      textNode.removeAttribute('clip-path');
      const first = textNode.querySelector('tspan');
      const x = first ? first.getAttribute('x') : textNode.getAttribute('x');
      textNode.textContent = '';
      String(str).split('\n').forEach((ln, i) => {
        const ts = el('tspan', { x, dy: i === 0 ? 0 : '1.25em' }, textNode);
        ts.textContent = ln;
      });
    });
    tl.to(textNode, Object.assign({ opacity: 1, duration: 0.2 }, o.fill ? { attr: { fill: o.fill } } : {}));
    return tl;
  }

  window.Sketch = Sketch;
  window.Anim = { draw, write, pop, fadeIn, fadeOut, flow, count, retext };
})();
