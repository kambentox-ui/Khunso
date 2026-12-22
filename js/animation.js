/* Motion helpers: whole-image movement only. No face/limb distortion. */
(function () {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.HNYAnimation = {
    reducedMotion: reduced,
    showCelebration(container) {
      if (!container || reduced) return;
      container.replaceChildren();
      const symbols = ['✦', '♡', '♥', '✧', '✿', '✷'];
      for (let i = 0; i < 42; i++) {
        const item = document.createElement('span');
        item.className = 'confetti';
        item.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        item.style.setProperty('--left', `${Math.random() * 100}%`);
        item.style.setProperty('--size', `${12 + Math.random() * 20}px`);
        item.style.setProperty('--duration', `${3 + Math.random() * 3}s`);
        item.style.animationDelay = `${Math.random() * 1.5}s`;
        container.appendChild(item);
      }
    }
  };
})();
