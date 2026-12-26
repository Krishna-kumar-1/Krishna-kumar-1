// Runs whichever scene the page loaded, live.
(async () => {
  await (window.setupBanner || window.setupCabinet)();
  const t0 = performance.now();
  (function loop() {
    window.renderAt((performance.now() - t0) / 1000);
    requestAnimationFrame(loop);
  })();
})();
