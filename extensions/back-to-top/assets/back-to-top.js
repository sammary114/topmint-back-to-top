(function () {
  function initBackToTop() {
    var btn = document.getElementById('topmint-btt-btn');
    if (!btn || btn.dataset.initialized === 'true') return;
    btn.dataset.initialized = 'true';

    var bar = document.getElementById('topmint-btt-bar');
    var barFill = document.getElementById('topmint-btt-bar-fill');
    var ringValue = document.getElementById('topmint-btt-ring-value');
    var pctEl = document.getElementById('topmint-btt-pct');

    var showAfter = parseInt(btn.dataset.showAfter, 10);
    if (isNaN(showAfter) || showAfter < 0) showAfter = 300;

    var scrollBehavior = btn.dataset.scrollBehavior === 'instant' ? 'auto' : 'smooth';
    var prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) scrollBehavior = 'auto';

    var ticking = false;

    function update() {
      ticking = false;
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
      var docHeight =
        Math.max(
          document.body.scrollHeight || 0,
          document.documentElement.scrollHeight || 0
        ) - window.innerHeight;
      var progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      var pct = Math.round(progress * 100);

      var visible = scrollTop >= showAfter;
      if (visible) {
        btn.classList.add('is-visible');
        btn.setAttribute('aria-hidden', 'false');
        btn.setAttribute('tabindex', '0');
      } else {
        btn.classList.remove('is-visible');
        btn.setAttribute('aria-hidden', 'true');
        btn.setAttribute('tabindex', '-1');
      }

      if (ringValue) {
        ringValue.style.strokeDashoffset = String(100 - pct);
      }

      if (barFill) {
        barFill.style.width = pct + '%';
      }

      if (bar) {
        bar.setAttribute('aria-valuenow', String(pct));
      }

      if (pctEl) {
        pctEl.textContent = pct + '%';
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    btn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: scrollBehavior,
      });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBackToTop);
  } else {
    initBackToTop();
  }
})();
