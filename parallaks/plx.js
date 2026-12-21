/* Параллакс первого экрана гостевого дома: слои .L[data-d] (0 — далеко, 1 — близко) внутри .stage.
   Сцена .stage держит пропорции исходника (data-w, data-h) и закрывает экран, как cover; фокус по горизонтали — data-fx (телефон — data-fxm).
   Движение: мышь на компьютере, наклон телефона (Android сразу, iPhone — после касания), прокрутка — дальние слои отстают.
   Свои движения слоёв (волны, чайки, зонт) — CSS-анимации внутренних элементов, сюда не входят.
   prefers-reduced-motion — только неподвижная сцена. Вне экрана и в скрытой вкладке — пауза. */
(function () {
  'use strict';
  var hero = document.querySelector('.plx'); if (!hero) return;
  var stage = hero.querySelector('.stage'), L = [].slice.call(hero.querySelectorAll('[data-d]'));
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) hero.classList.add('still');
  function fit() {
    var w = hero.clientWidth, h = hero.clientHeight, sw = +stage.dataset.w, sh = +stage.dataset.h;
    var s = Math.max(w / sw, h / sh) * 1.06, W = sw * s, H = sh * s;
    var mob = w < 700, fx = +(mob ? stage.dataset.fxm || stage.dataset.fx : stage.dataset.fx) || 0.5, fy = +stage.dataset.fy || 0.5;
    stage.style.width = W + 'px'; stage.style.height = H + 'px';
    stage.style.left = ((w - W) * fx) + 'px'; stage.style.top = ((h - H) * fy) + 'px';
  }
  fit(); addEventListener('resize', fit);
  if (reduce) return;
  var tx = 0, ty = 0, mx = 0, my = 0, on = true, raf = 0, base = null;
  var K = innerWidth < 700 ? 18 : 34;
  function kick() { if (!raf && on) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0;
    mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
    var y = Math.min(scrollY, hero.offsetHeight);
    for (var i = 0; i < L.length; i++) {
      var d = +L[i].dataset.d;
      L[i].style.transform = 'translate3d(' + (-mx * d * K).toFixed(2) + 'px,' + (y * (1 - d) * 0.45 - my * d * K * 0.5).toFixed(2) + 'px,0)';
    }
    if (Math.abs(tx - mx) > 0.001 || Math.abs(ty - my) > 0.001) kick();
  }
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', function (e) { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; kick(); }, { passive: true });
  } else {
    var tilt = function (e) {
      if (e.gamma == null) return;
      if (!base) base = { g: e.gamma, b: e.beta };
      base.g += (e.gamma - base.g) * 0.005; base.b += (e.beta - base.b) * 0.005;
      tx = Math.max(-1, Math.min(1, (e.gamma - base.g) / 12)); ty = Math.max(-1, Math.min(1, (e.beta - base.b) / 12)); kick();
    };
    var D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') {   // iPhone: разрешение только по касанию
      hero.addEventListener('touchend', function ask() {
        hero.removeEventListener('touchend', ask);
        D.requestPermission().then(function (r) { if (r === 'granted') addEventListener('deviceorientation', tilt, { passive: true }); }).catch(function () {});
      });
    } else if (D) addEventListener('deviceorientation', tilt, { passive: true });
  }
  addEventListener('scroll', kick, { passive: true });
  new IntersectionObserver(function (e) {
    on = e[0].isIntersecting; hero.classList.toggle('paused', !on); if (on) kick();
  }).observe(hero);
  document.addEventListener('visibilitychange', function () { hero.classList.toggle('paused', document.hidden); });
  kick();
})();
