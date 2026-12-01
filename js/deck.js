/* Step-based deck engine.
   A scene = { title, notes: [..per step], build(ctx) -> [stepFn, ...] }.
   stepFn(tl, ctx) adds its animation to a GSAP timeline.
   Going back rebuilds the scene and fast-forwards earlier steps, so every step is reproducible. */
(function () {
  const svg = document.getElementById('stage');
  const hud = document.getElementById('hud');
  const notesEl = document.getElementById('notes');
  const scenes = [];
  let layer = null;
  let steps = [];
  let active = null;
  let ambient = [];
  let ctx = null;
  const cur = { scene: 0, step: 0 };

  function killAll() {
    if (active) active.kill();
    ambient.forEach((t) => t.kill());
    ambient = [];
    active = null;
  }

  function render(si, step, { animate = true, fade = false } = {}) {
    killAll();
    const old = layer;
    if (old) {
      if (fade) gsap.to(old, { opacity: 0, duration: 0.3, onComplete: () => old.remove() });
      else old.remove();
    }
    layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    svg.appendChild(layer);
    const S = Sketch(layer);
    ctx = { S, C: S.C, A: Anim, ambient: (t) => (ambient.push(t), t) };
    steps = scenes[si].build(ctx);
    step = Math.max(0, Math.min(step, steps.length - 1));
    for (let i = 0; i < step; i++) {
      const tl = gsap.timeline({ paused: true });
      steps[i](tl, ctx);
      tl.progress(1);
      tl.kill();
    }
    const tl = gsap.timeline({ paused: true });
    if (fade) tl.delay(0.25);
    steps[step](tl, ctx);
    if (animate) tl.play();
    else tl.progress(1);
    active = tl;
    cur.scene = si;
    cur.step = step;
    updateHud();
  }

  function next() {
    if (cur.step < steps.length - 1) {
      if (active) active.progress(1);
      const tl = gsap.timeline();
      steps[cur.step + 1](tl, ctx);
      active = tl;
      cur.step++;
      updateHud();
    } else if (cur.scene < scenes.length - 1) {
      render(cur.scene + 1, 0, { fade: true });
    }
  }

  function prev() {
    if (cur.step > 0) render(cur.scene, cur.step - 1, { animate: false });
    else if (cur.scene > 0) render(cur.scene - 1, Infinity, { animate: false });
  }

  function updateHud() {
    const n = steps.length;
    const dots = Array.from({ length: n }, (_, i) => (i <= cur.step ? '●' : '○')).join(' ');
    hud.textContent = `${cur.scene + 1}/${scenes.length}  ${dots}`;
    const notes = scenes[cur.scene].notes || [];
    notesEl.innerHTML =
      `<div class="nt">${scenes[cur.scene].title} — step ${cur.step + 1}/${n}</div>` +
      `<div>${notes[cur.step] || '<em>(no notes)</em>'}</div>` +
      (notes[cur.step + 1] ? `<div class="nx">next → ${notes[cur.step + 1]}</div>` : '');
    history.replaceState(null, '', `#${cur.scene + 1}.${cur.step + 1}`);
  }

  function parseHash() {
    const m = location.hash.match(/#(\d+)(?:\.(\d+))?/);
    return m ? [Math.max(0, +m[1] - 1), Math.max(0, +(m[2] || 1) - 1)] : [0, 0];
  }

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case ' ':
      case 'PageDown':
      case 'Enter':
        e.preventDefault();
        next();
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
      case 'Backspace':
        e.preventDefault();
        prev();
        break;
      case 'r':
        render(cur.scene, cur.step, { animate: true });
        break;
      case 'n':
        document.body.classList.toggle('show-notes');
        break;
      case 'h':
        document.body.classList.toggle('hide-hud');
        break;
      case 'f':
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
        break;
      case 'Home':
        render(0, 0);
        break;
    }
  });
  svg.addEventListener('click', next);

  window.Deck = {
    scene: (def) => scenes.push(def),
    start() {
      // unicode-range fonts only load on first use, so force-load before measuring any text
      Promise.all([document.fonts.load('40px Excalifont', 'Token ×²'), document.fonts.load('40px "Comic Shanns"', 'msg →')]).then(() => {
        const [s, st] = parseHash();
        render(Math.min(s, scenes.length - 1), st, { animate: st === 0 });
      });
    },
  };
})();
