/* Фоны Magic UI (magicui.design, они же на 21st.dev), переписаны с React на чистый JS без изменения поведения.
   Particles, Meteors, Ripple, LightRays — github.com/magicuidesign/magicui, apps/www/registry/magicui/*.tsx
   MIT License, Copyright (c) Magic UI. Permission is hereby granted, free of charge, to any person obtaining a copy
   of this software ... (полный текст: https://github.com/magicuidesign/magicui/blob/main/LICENSE.md) */
(function () {
  function layer(host) {
    var d = document.createElement('div');
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0';
    host.insertBefore(d, host.firstChild);
    return d;
  }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Particles: quantity, staticity, ease, size, color, vx, vy */
  function Particles(host, o) {
    o = Object.assign({ quantity: 100, staticity: 50, ease: 50, size: 0.4, color: '#ffffff', vx: 0, vy: 0 }, o || {});
    var box = layer(host), cv = document.createElement('canvas'); box.appendChild(cv);
    var ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1, W = 0, H = 0, circles = [], mouse = { x: 0, y: 0 };
    var hex = o.color.replace('#', ''); if (hex.length === 3) hex = hex.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(hex, 16), rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(', ');
    function params() {
      return { x: Math.floor(Math.random() * W), y: Math.floor(Math.random() * H), translateX: 0, translateY: 0,
        size: Math.floor(Math.random() * 2) + o.size, alpha: 0, targetAlpha: parseFloat((Math.random() * 0.6 + 0.1).toFixed(1)),
        dx: (Math.random() - 0.5) * 0.1, dy: (Math.random() - 0.5) * 0.1, magnetism: 0.1 + Math.random() * 4 };
    }
    function draw(c) {
      ctx.translate(c.translateX, c.translateY); ctx.beginPath(); ctx.arc(c.x, c.y, c.size, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(' + rgb + ', ' + c.alpha + ')'; ctx.fill(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function resize() {
      W = box.offsetWidth; H = box.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); circles = []; for (var i = 0; i < o.quantity; i++) circles.push(params());
    }
    function remap(v, a1, b1, a2, b2) { var r = ((v - a1) * (b2 - a2)) / (b1 - a1) + a2; return r > 0 ? r : 0; }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      for (var i = circles.length - 1; i >= 0; i--) {
        var c = circles[i];
        var edge = Math.min(c.x + c.translateX - c.size, W - c.x - c.translateX - c.size, c.y + c.translateY - c.size, H - c.y - c.translateY - c.size);
        var re = parseFloat(remap(edge, 0, 20, 0, 1).toFixed(2));
        if (re > 1) { c.alpha += 0.02; if (c.alpha > c.targetAlpha) c.alpha = c.targetAlpha; } else c.alpha = c.targetAlpha * re;
        c.x += c.dx + o.vx; c.y += c.dy + o.vy;
        c.translateX += (mouse.x / (o.staticity / c.magnetism) - c.translateX) / o.ease;
        c.translateY += (mouse.y / (o.staticity / c.magnetism) - c.translateY) / o.ease;
        draw(c);
        if (c.x < -c.size || c.x > W + c.size || c.y < -c.size || c.y > H + c.size) { circles.splice(i, 1); circles.push(params()); }
      }
      requestAnimationFrame(frame);
    }
    window.addEventListener('mousemove', function (e) {
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left - W / 2, y = e.clientY - r.top - H / 2;
      if (x < W / 2 && x > -W / 2 && y < H / 2 && y > -H / 2) { mouse.x = x; mouse.y = y; }
    });
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(resize, 200); });
    resize(); frame();
  }

  /* Meteors: number, minDelay, maxDelay, minDuration, maxDuration, angle, color. В оригинале Tailwind rotate-(--angle) — это свойство rotate, оно складывается с transform из анимации */
  function Meteors(host, o) {
    o = Object.assign({ number: 20, minDelay: 0.2, maxDelay: 1.2, minDuration: 2, maxDuration: 10, angle: 215, color: '#71717a' }, o || {});
    if (reduce) return;
    var box = layer(host), w = host.offsetWidth || window.innerWidth;
    for (var i = 0; i < o.number; i++) {
      var s = document.createElement('span');
      s.style.cssText = 'position:absolute;top:-5%;width:2px;height:2px;border-radius:999px;background:' + o.color +
        ';box-shadow:0 0 0 1px #ffffff10;--angle:' + (-o.angle) + 'deg;rotate:var(--angle);left:' + Math.floor(Math.random() * w) + 'px;' +
        'animation:mu-meteor ' + Math.floor(Math.random() * (o.maxDuration - o.minDuration) + o.minDuration) + 's linear infinite;animation-delay:' +
        (Math.random() * (o.maxDelay - o.minDelay) + o.minDelay) + 's';
      var tail = document.createElement('div');
      tail.style.cssText = 'position:absolute;top:50%;z-index:-1;height:1px;width:50px;transform:translateY(-50%);background:linear-gradient(to right,' + o.color + ',transparent)';
      s.appendChild(tail); box.appendChild(s);
    }
  }

  /* Ripple: mainCircleSize, mainCircleOpacity, numCircles, color */
  function Ripple(host, o) {
    o = Object.assign({ mainCircleSize: 210, mainCircleOpacity: 0.24, numCircles: 8, color: '#0a0a0a', fill: 'rgba(10,10,10,.25)', x: '50%', y: '50%' }, o || {});
    var box = layer(host);
    box.style.webkitMaskImage = box.style.maskImage = 'linear-gradient(to bottom,white,transparent)';
    for (var i = 0; i < o.numCircles; i++) {
      var c = document.createElement('div'), size = o.mainCircleSize + i * 70;
      c.style.cssText = 'position:absolute;border-radius:999px;border:1px solid ' + o.color + ';background:' + o.fill +
        ';box-shadow:0 20px 25px -5px rgba(0,0,0,.1),0 8px 10px -6px rgba(0,0,0,.1);width:' + size + 'px;height:' + size + 'px;opacity:' +
        (o.mainCircleOpacity - i * 0.03) + ';top:' + o.y + ';left:' + o.x + ';transform:translate(-50%,-50%) scale(1);' +
        (reduce ? '' : 'animation:mu-ripple 2s ease ' + (i * 0.2) + 's infinite');
      box.appendChild(c);
    }
  }

  /* LightRays: count, color, blur, speed, length */
  function LightRays(host, o) {
    o = Object.assign({ count: 7, color: 'rgba(160, 210, 255, 0.2)', blur: 36, speed: 14, length: '70vh' }, o || {});
    var box = layer(host); box.style.isolation = 'isolate';
    box.style.setProperty('--light-rays-color', o.color);
    ['radial-gradient(circle at 20% 15%, color-mix(in srgb, var(--light-rays-color) 45%, transparent), transparent 70%)',
     'radial-gradient(circle at 80% 10%, color-mix(in srgb, var(--light-rays-color) 35%, transparent), transparent 75%)'].forEach(function (bg) {
      var g = document.createElement('div'); g.style.cssText = 'position:absolute;inset:0;opacity:.6;background:' + bg; box.appendChild(g);
    });
    if (reduce) return;
    var cycle = Math.max(o.speed, 0.1);
    for (var i = 0; i < o.count; i++) {
      var left = 8 + Math.random() * 84, rot = -28 + Math.random() * 56, width = 160 + Math.random() * 160, swing = 0.8 + Math.random() * 1.8,
        delay = Math.random() * cycle, dur = cycle * (0.75 + Math.random() * 0.5), inten = 0.6 + Math.random() * 0.5;
      var r = document.createElement('div');
      r.style.cssText = 'position:absolute;top:-12%;left:' + left + '%;height:' + o.length + ';width:' + width + 'px;transform-origin:top;border-radius:999px;' +
        'background:linear-gradient(to bottom,color-mix(in srgb,var(--light-rays-color) 70%,transparent),transparent);opacity:0;mix-blend-mode:screen;filter:blur(' + o.blur + 'px)';
      box.appendChild(r);
      r.animate([{ opacity: 0, transform: 'translateX(-50%) rotate(' + (rot - swing) + 'deg)' },
                 { opacity: inten, transform: 'translateX(-50%) rotate(' + (rot + swing) + 'deg)' },
                 { opacity: 0, transform: 'translateX(-50%) rotate(' + (rot - swing) + 'deg)' }],
                { duration: dur * 1100, delay: delay * 1000, iterations: Infinity, easing: 'ease-in-out' });
    }
  }

  var st = document.createElement('style');
  st.textContent = '@keyframes mu-meteor{0%{transform:rotate(var(--angle)) translateX(0);opacity:1}70%{opacity:1}100%{transform:rotate(var(--angle)) translateX(-500px);opacity:0}}' +
    '@keyframes mu-ripple{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-50%) scale(.9)}}';
  document.head.appendChild(st);
  window.MagicUI = { Particles: Particles, Meteors: Meteors, Ripple: Ripple, LightRays: LightRays };
})();
