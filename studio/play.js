// Runs a scene live. Press W in the banner to hold the wireframe view.
(async () => {
  const ready = () => window.setupCabinet || (window.setupFilm && window.__S);
  while (!ready()) await new Promise(r => setTimeout(r, 50));
  await (window.setupCabinet || window.setupFilm)();
  let wire = false;
  addEventListener("keydown", e => { if (e.key.toLowerCase() === "w") wire = true; });
  addEventListener("keyup", () => { wire = false; });
  const t0 = performance.now();
  (function loop() {
    window.renderAt((performance.now() - t0) / 1000, wire);
    requestAnimationFrame(loop);
  })();
})();
