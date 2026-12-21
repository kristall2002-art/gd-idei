/* Видео первого экрана гостевого дома: «продаём мечту» (задание KATE 20.12 по словам Сергея).
   <section class="hero ... vid" data-kind="sea|ski|hike|lake"> с <video class="hv" muted playsinline loop preload="none"
   data-d="…mp4" data-m="…mp4" [data-d2 data-m2 — летнее видео для горнолыжных: с мая по ноябрь]>.
   Под видео — постер <picture class="hp"> (телефонный и компьютерный кадр), поэтому без видео виден кадр: iPhone в энергосбережении,
   prefers-reduced-motion, экономия трафика. Видео проявляется только после события playing. Звук — отдельной дорожкой и только по нажатию кнопки .snd. */
(function () {
  'use strict';
  var hero = document.querySelector('.hero.vid'); if (!hero) return;
  var v = hero.querySelector('video.hv'); if (!v) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var save = navigator.connection && navigator.connection.saveData;
  var mob = window.matchMedia('(max-width: 700px), (orientation: portrait) and (max-width: 900px)').matches;
  var m = new Date().getMonth() + 1, summer = m >= 5 && m <= 11;
  var alt = summer && v.dataset.d2;
  if (alt) {   // горнолыжный дом летом — горы и тропы вместо склона
    var pic = hero.querySelector('.hp');
    if (pic) { pic.querySelector('source').srcset = v.dataset.p2m; pic.querySelector('img').src = v.dataset.p2d; }
  }
  var src = alt ? (mob ? v.dataset.m2 : v.dataset.d2) : (mob ? v.dataset.m : v.dataset.d);
  var snd = hero.querySelector('.snd'), au = hero.querySelector('audio');
  if (snd && au) {
    snd.addEventListener('click', function () {
      if (au.paused) {
        au.volume = 0; var p = au.play(); if (p && p.catch) p.catch(function () {});
        var k = 0, t = setInterval(function () { k++; try { au.volume = Math.min(0.6, k * 0.06); } catch (e) {} if (k >= 10) clearInterval(t); }, 80);
        snd.classList.add('on'); snd.setAttribute('aria-pressed', 'true');
      } else { au.pause(); snd.classList.remove('on'); snd.setAttribute('aria-pressed', 'false'); }
    });
  }
  if (reduce || save || !src) return;
  v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.playsInline = true;
  v.addEventListener('playing', function () { hero.classList.add('vplay'); });
  function go() {
    if (!v.getAttribute('src')) { v.src = src; v.load(); }
    var p = v.play(); if (p && p.catch) p.catch(function () { hero.classList.remove('vplay'); });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) go(); else v.pause(); }, { threshold: 0.1 }).observe(hero);
  } else go();
  document.addEventListener('visibilitychange', function () { if (document.hidden) v.pause(); else if (hero.getBoundingClientRect().bottom > 0) go(); });
})();
