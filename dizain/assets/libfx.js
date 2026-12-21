/* Подключение готовых эффектов из библиотек (Magic UI — MIT, Uiverse — MIT; см. libfx.css) по атрибутам body:
   data-lh — заголовки (ls, ex, comic, flip, ex+flip), data-la — выделение (aurora, sparkles), data-lc — карточки (mc, neon, beam, shine, glare), data-lb — кнопки (shim, rain, pulse, shiny, p3d). */
(function () {
  var d = document, b = d.body, $ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(pointer:fine)').matches;
  var H = (b.dataset.lh || '').split('+'), A = b.dataset.la, C = b.dataset.lc, B = b.dataset.lb;
  var CARDS = b.dataset.lcs || '.ak,.bt,.t,.rtl,.sk,.sg,.stp,.po,.ccc,.gl,.gl2,.bdg,.si,.rcp,.arc,.cir,.mi,.bi,.rts li';
  /* data-lroot (21.12, сайты гостевых домов): эффекты заголовков и кнопок только внутри этого блока — плашки первого экрана */
  var R = b.dataset.lroot ? d.querySelector(b.dataset.lroot) : d; if (!R) return;
  var heads = $('h1,h2', R).filter(function (h) { return !h.closest('.ft') && !h.querySelector('.kl i') && !h.classList.contains('kl'); });
  function txt(h) { return (h.innerText || h.textContent).replace(/[ \t]+/g, ' ').trim(); }

  /* Text 3D Flip: делим текстовые узлы на слова и буквы, каждая буква — две грани */
  function split(h) {
    var k = 0, walk = function (n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.appendChild(d.createTextNode(' ')); return; }
            var ws = d.createElement('span'); ws.className = 'lfx-w';
            Array.from(w).forEach(function (ch) {
              var s = d.createElement('span'); s.className = 'lfx-c'; s.style.setProperty('--i', k++);
              s.innerHTML = '<i></i><b aria-hidden="true"></b>'; s.firstChild.textContent = ch; s.firstChild.dataset.c = ch; s.lastChild.textContent = ch; ws.appendChild(s);
            });
            f.appendChild(ws);
          });
          n.replaceChild(f, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    };
    walk(h); h.classList.add('lfx-flip');
    var go = function () { h.classList.add('on'); setTimeout(function () { h.classList.remove('on'); }, 1400); };
    h.addEventListener('mouseenter', function () { h.classList.add('on'); });
    h.addEventListener('mouseleave', function () { h.classList.remove('on'); });
    if (!reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { setTimeout(go, 500); io.disconnect(); } }); }, { threshold: .6 });
      io.observe(h);
    }
  }
  heads.forEach(function (h) {
    var t0 = txt(h);   // текст для слоёв-двойников берём до деления на буквы: у разделённых букв две грани и innerText удвоится
    if (H.indexOf('flip') >= 0 && (h.tagName === 'H1' || b.dataset.lflip2)) split(h);
    if (H.indexOf('ls') >= 0) { h.dataset.text = t0; h.classList.add('lfx-ls'); }
    if (H.indexOf('ex') >= 0) { h.dataset.text = t0; h.classList.add('lfx-ex'); }
    if (H.indexOf('comic') >= 0 && h.tagName === 'H1') h.classList.add('lfx-comic');
    else if (H.indexOf('comic') >= 0) { h.dataset.text = t0; h.classList.add('lfx-ex'); }
  });
  var h1 = d.querySelector('h1');
  if (h1 && A === 'aurora') {   // градиент — на выделенном слове; буквы в движении (.kl, разделённые) градиентом не заливаем: он ломает их отрисовку
    var em = h1.querySelector('.o,em,.ac,.nw');
    if (em && !em.querySelector('.kl,.lfx-c')) em.classList.add('lfx-aurora'); else if (!h1.querySelector('.kl,.lfx-c')) h1.classList.add('lfx-aurora');
  }
  if (h1 && A === 'sparkles' && !reduce) {
    h1.classList.add('lfx-spk');
    var star = function () {
      var s = d.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 21 21'); s.setAttribute('class', 'lfx-star');
      s.innerHTML = '<path d="M9.82531 0.843845C10.0553 0.215178 10.9446 0.215178 11.1746 0.843845L11.8618 2.72026C12.4006 4.19229 12.3916 6.39157 13.5 7.5C14.6084 8.60843 16.8077 8.59935 18.2797 9.13822L20.1561 9.82534C20.7858 10.0553 20.7858 10.9447 20.1561 11.1747L18.2797 11.8618C16.8077 12.4007 14.6084 12.3916 13.5 13.5C12.3916 14.6084 12.4006 16.8077 11.8618 18.2798L11.1746 20.1562C10.9446 20.7858 10.0553 20.7858 9.82531 20.1562L9.13819 18.2798C8.59932 16.8077 8.60843 14.6084 7.5 13.5C6.39157 12.3916 4.19225 12.4007 2.72023 11.8618L0.843814 11.1747C0.215148 10.9447 0.215148 10.0553 0.843814 9.82534L2.72023 9.13822C4.19225 8.59935 6.39157 8.60843 7.5 7.5C8.60843 6.39157 8.59932 4.19229 9.13819 2.72026L9.82531 0.843845Z"/>';
      s.style.left = (Math.random() * 100) + '%'; s.style.top = (Math.random() * 100) + '%'; s.style.fill = Math.random() > .5 ? (b.dataset.ls1 || '#9e7aff') : (b.dataset.ls2 || '#fe8bbb');
      s.style.animationDelay = (Math.random() * .4) + 's'; h1.appendChild(s); setTimeout(function () { s.remove(); }, 1600 + Math.random() * 600);
    };
    for (var i = 0; i < 6; i++) star(); setInterval(function () { star(); star(); }, 260);
  }

  /* Карточки */
  var cards = C ? $(CARDS).filter(function (e) { return !e.closest('.ft,.bar'); }) : [];
  cards.forEach(function (e, i) {
    e.classList.remove('tilt'); e.style.removeProperty('--rx'); e.style.removeProperty('--ry');
    if (C === 'mc') { e.classList.add('lfx-mc'); e.addEventListener('pointermove', function (ev) { var r = e.getBoundingClientRect(); e.style.setProperty('--mx', (ev.clientX - r.left) + 'px'); e.style.setProperty('--my', (ev.clientY - r.top) + 'px'); }); }
    if (C === 'neon') e.classList.add('lfx-neon');
    if (C === 'beam') { e.classList.add('lfx-beam'); var m = d.createElement('span'); m.className = 'lfx-bm'; m.innerHTML = '<i></i>'; m.firstChild.style.setProperty('--lfx-bdl', (-i * 1.7) + 's'); e.appendChild(m); }
    if (C === 'shine') e.classList.add('lfx-shine');
    if (C === 'glare') e.classList.add('lfx-glare');
  });
  /* без мыши (телефон) блик и пятно света показываем, когда карточка в центре экрана */
  if (!fine && (C === 'mc' || C === 'glare') && 'IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('lfx-show', e.isIntersecting); }); }, { rootMargin: '-35% 0px -35% 0px' });
    cards.forEach(function (e) { io2.observe(e); });
  }

  /* Кнопки */
  $('.btn:not(.ghost)', R).forEach(function (e) {
    if (B === 'shim') { e.classList.add('lfx-shim'); var s = d.createElement('span'); s.className = 'lfx-sh'; s.innerHTML = '<span><i></i></span>'; e.insertBefore(s, e.firstChild); var g = d.createElement('span'); g.className = 'lfx-bg'; e.insertBefore(g, e.firstChild); }
    if (B === 'rain') e.classList.add('lfx-rain');
    if (B === 'pulse') e.classList.add('lfx-pulse');
    if (B === 'shiny') e.classList.add('lfx-shiny');
    if (B === 'p3d') e.classList.add('lfx-p3d');
  });
})();
