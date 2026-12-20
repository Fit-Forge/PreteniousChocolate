(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const frames = [...document.querySelectorAll('[data-parallax]')];
  if (!frames.length) return;

  let ticking = false;
  function update() {
    ticking = false;
    if (reducedMotion.matches) {
      frames.forEach(frame => frame.style.removeProperty('--parallax-y'));
      return;
    }
    const height = window.innerHeight;
    const positions = frames.map(frame => ({frame, rect: frame.getBoundingClientRect()}));
    for (const {frame, rect} of positions) {
      if (rect.bottom < 0 || rect.top > height) continue;
      const compact = window.innerWidth <= 620;
      const travel = Math.min(compact ? 72 : 105, rect.height * (compact ? .14 : .175));
      const progress = (height / 2 - (rect.top + rect.height / 2)) /
        Math.max(1, (height + rect.height) / 2);
      const depth = Number(frame.dataset.depth) || 1;
      const offset = Math.max(-travel, Math.min(travel, progress * travel * depth * 1.55));
      frame.style.setProperty('--parallax-y', offset.toFixed(1) + 'px');
    }
  }
  function schedule() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule, {passive: true});
  window.addEventListener('pageshow', schedule);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', schedule);
  else if (reducedMotion.addListener) reducedMotion.addListener(schedule);
  schedule();
})();
