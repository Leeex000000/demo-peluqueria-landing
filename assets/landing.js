/* NexAd · Landing: cabecera, horario de hoy, nota que cuenta una vez, barra del móvil, cookies con Consent Mode v2. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* el día de hoy en el horario (hora de Canarias) */
  try {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Atlantic/Canary', weekday: 'short' }).formatToParts(new Date());
    var wd = p.filter(function (x) { return x.type === 'weekday'; })[0].value;
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd);
    document.querySelectorAll('.hours dt').forEach(function (dt) {
      if ((dt.dataset.d || '').split(',').indexOf(String(day)) > -1) { dt.classList.add('today'); dt.nextElementSibling.classList.add('today'); }
    });
  } catch (e) {}

  /* la nota de Google sube de 0 a su valor la primera vez que se ve */
  var score = document.querySelector('[data-count]');
  if (score) {
    var to = parseFloat(score.dataset.count), done = false;
    var show = function (v) { score.textContent = v.toFixed(1).replace('.', ','); };
    if (reduce || !('IntersectionObserver' in window)) show(to);
    else {
      show(0);
      new IntersectionObserver(function (es, io) {
        if (!es[0].isIntersecting || done) return;
        done = true; io.disconnect();
        var t0 = null;
        (function step(ts) {
          if (!t0) t0 = ts;
          var k = Math.min(1, (ts - t0) / 1500); k = 1 - Math.pow(1 - k, 3);
          show(to * k);
          if (k < 1) requestAnimationFrame(step);
        })(performance.now());
      }, { threshold: 0.4 }).observe(score);
    }
  }

  /* cabecera con línea al bajar; botón flotante y barra del móvil cuando el botón de la portada ya no se ve */
  var nav = document.getElementById('nav'), fab = document.querySelector('.fab'), bar = document.querySelector('.callbar');
  var closes = document.querySelectorAll('[data-close], footer'), ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, show = y > window.innerHeight * 0.6, hide = false;
    nav.classList.toggle('is-solid', y > 8);
    closes.forEach(function (c) { var r = c.getBoundingClientRect(); if (r.top < window.innerHeight - 60 && r.bottom > 0) hide = true; });
    if (fab) fab.classList.toggle('show', show && !hide);
    if (bar) { bar.classList.toggle('show', show && !hide); document.body.classList.toggle('bar-on', show && !hide); }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* cookies con Consent Mode v2: análisis solo si se acepta */
  var KEY = 'consent-v1', ck = document.querySelector('[data-cookie]');
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  window.dataLayer = window.dataLayer || []; function gtag() { dataLayer.push(arguments); }
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
  if (ck) {
    var prev = read();
    if (prev) gtag('consent', 'update', { analytics_storage: prev }); else setTimeout(function () { ck.hidden = false; }, 1800);
    document.querySelectorAll('[data-cookie-choice]').forEach(function (b) { b.addEventListener('click', function () { var v = b.dataset.cookieChoice; save(v); gtag('consent', 'update', { analytics_storage: v }); ck.hidden = true; }); });
    document.querySelectorAll('[data-cookie-open]').forEach(function (b) { b.addEventListener('click', function () { ck.hidden = false; ck.querySelector('button').focus(); }); });
  }
})();

/* Entradas al aparecer en pantalla, una sola vez (IntersectionObserver, sin escuchar el scroll). Con "reducir movimiento" no se aplican. */
(function () {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var q = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function mark(list, cls) { list.forEach(function (el) { el.classList.add(cls); var k = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0; el.style.setProperty('--i', Math.min(k, 5)); }); }
  mark(q('.why__main, .wcard, .pcard, .pasos li, .lugar__card, .cta__txt, main .head, .steps__cta'), 'rv');
  mark(q('.gal .ph, .cta__pic, .lugar__map'), 'rv-img');
  q('.pcard').forEach(function (c) { Array.prototype.forEach.call(c.querySelectorAll('.rows li'), function (li, k) { li.style.setProperty('--k', k); }); });
  var stars = document.querySelector('.reviews .stars');
  if (stars) { stars.innerHTML = stars.textContent.split('').map(function (c, k) { return '<span style="--s:' + k + '">' + c + '</span>'; }).join(''); stars.classList.add('rv-stars'); }
  /* una foto recortada del todo puede no contar como visible: se observa su contenedor */
  var who = new Map();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      /* también lo que ya quedó por encima (por ejemplo, al saltar con un enlace del menú) */
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      (who.get(e.target) || []).forEach(function (el) { el.classList.add('in'); });
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
  q('.rv, .rv-img, .rv-stars').forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9 && r.bottom > 0) { el.classList.add('in'); return; }
    var t = el.classList.contains('rv-img') ? el.parentElement : el;
    if (!who.has(t)) { who.set(t, []); io.observe(t); }
    who.get(t).push(el);
  });
})();
