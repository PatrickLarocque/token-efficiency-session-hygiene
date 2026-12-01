/* Reusable doodles for the code-mode scenes: the model, a context window, an MCP server grid. */
(function () {
  /** purple rounded square with a hand-drawn asterisk */
  function ModelIcon(S, cx, cy, size = 90, parent, color = 'purple') {
    const g = S.group(parent);
    S.rrect(cx - size / 2, cy - size / 2, size, size, 16, { stroke: S.C[color], fill: S.C[color], hachureGap: 8, strokeWidth: 2.6 }, g);
    const r = size * 0.22;
    [0, 60, 120].forEach((a) => {
      const t = (a * Math.PI) / 180;
      S.line(cx - r * Math.cos(t), cy - r * Math.sin(t), cx + r * Math.cos(t), cy + r * Math.sin(t), { stroke: S.C.ink, strokeWidth: 3.5, roughness: 0.5 }, g);
    });
    return g;
  }

  /** window frame with a title bar and three dots */
  function WindowBox(S, x, y, w, h, color, parent) {
    const g = S.group(parent);
    const c = S.C[color] || color;
    S.rrect(x, y, w, h, 14, { stroke: c, strokeWidth: 2.6, fill: S.C.panel, fillStyle: 'solid' }, g);
    S.line(x + 4, y + 30, x + w - 4, y + 30, { stroke: c, strokeWidth: 1.8, roughness: 0.6 }, g);
    [0, 1, 2].forEach((i) => S.el('circle', { cx: x + w - 20 - i * 14, cy: y + 15, r: 4, fill: c }, g));
    return g;
  }

  /** a grid of small tool squares; returns { g, cells } */
  function ToolGrid(S, x, y, cols, rows, cell, gap, color, parent) {
    const g = S.group(parent);
    const cells = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const cx = x + c * (cell + gap), cy = y + r * (cell + gap);
        const n = S.el('rect', { x: cx, y: cy, width: cell, height: cell, rx: 4, fill: '#1d3340', stroke: S.C[color] || color, 'stroke-width': 1.6 }, g);
        cells.push({ n, x: cx, y: cy });
      }
    return { g, cells };
  }

  window.ModelIcon = ModelIcon;
  window.WindowBox = WindowBox;
  window.ToolGrid = ToolGrid;
})();
