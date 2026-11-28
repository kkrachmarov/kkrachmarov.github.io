/* Между морето и сърцето — плейър, размер на текста, сцена, плавно появяване. */
(function () {
  'use strict';

  // Рисуваната сцена (заместител, докато дойдат истинските снимки)
  var sh = '';
  for (var i = 0; i < 8; i++) sh += '<rect x="' + (238 - i * 6 + (i % 2) * 10) + '" y="' + (186 + i * 13) + '" width="' + (36 + i * 12) + '" height="' + (2 + i * 0.3) + '" rx="1.4" fill="#ffe7a8"/>';
  var SCENE = '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9d9dc"/><stop offset=".6" stop-color="#e6e4d6"/><stop offset="1" stop-color="#f4dcae"/></linearGradient>' +
    '<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f8b91"/><stop offset="1" stop-color="#34606a"/></linearGradient>' +
    '<radialGradient id="g" cx=".68" cy=".52" r=".4"><stop offset="0" stop-color="#fbe3a4" stop-opacity=".55"/><stop offset="1" stop-color="#fbe3a4" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="400" height="300" fill="url(#s)"/><rect width="400" height="300" fill="url(#g)"/>' +
    '<circle cx="272" cy="150" r="20" fill="#fbe3a4"/><rect y="176" width="400" height="130" fill="url(#w)"/><g class="sh">' + sh + '</g>' +
    '<path d="M0 150 C30 142 60 140 92 146 C112 150 128 160 140 178 L0 178Z" fill="#efe8da"/><path d="M0 178 L140 178 C122 170 100 166 70 168 C40 166 18 170 0 172Z" fill="#d6ccb8"/>' +
    '<g fill="#3d3530"><rect x="40" y="134" width="30" height="2.4" rx="1"/><rect x="42" y="136" width="2" height="8"/><rect x="66" y="136" width="2" height="8"/><rect x="41" y="127" width="28" height="1.8" rx=".9"/><circle cx="58" cy="117" r="3.6"/><path d="M54 121 h8 l1 13 h-10z"/></g>' +
    '<path d="M150 70 q4 -4 8 0 q4 -4 8 0M190 92 q3 -3 6 0 q3 -3 6 0" stroke="#4d5a5e" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>';
  var scenes = document.querySelectorAll('.scene');
  for (var k = 0; k < scenes.length; k++) scenes[k].innerHTML = SCENE;

  // Плейър
  var au = document.getElementById('au');
  if (au) {
    var pb = document.getElementById('pb'), ico = document.getElementById('ico'), prg = document.getElementById('prg'),
        err = document.getElementById('err');
    // Лента за превъртане (създава се, ако страницата е от по-стара версия)
    var seek = document.getElementById('seek');
    if (!seek) {
      var meta = document.querySelector('.meta');
      var old = meta && meta.querySelector('.t');
      var total = old ? old.textContent.split('/').pop().trim() : '–:––';
      var box = document.createElement('div');
      box.className = 'seek';
      box.innerHTML = '<span class="t" id="cur">0:00</span><input type="range" id="seek" min="0" max="1000" step="1" value="0" aria-label="Позиция в записа"><span class="t" id="dur"></span>';
      box.lastChild.textContent = total;
      meta.parentNode.insertBefore(box, meta.nextSibling);
      seek = document.getElementById('seek');
    }
    var cur = document.getElementById('cur'), dur = document.getElementById('dur');
    var PLAY = '<path d="M8 5v14l11-7z"/>', PAUSE = '<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.4z"/>';
    var fmt = function (s) { if (!isFinite(s)) return '–:––'; s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
    var dragging = false;
    var paint = function () {
      var p = au.duration ? au.currentTime / au.duration : 0;
      prg.style.strokeDashoffset = 339.3 * (1 - p);
      if (!dragging) seek.value = Math.round(p * 1000);
      seek.style.setProperty('--p', (seek.value / 10) + '%');
      cur.textContent = fmt(au.currentTime);
      if (au.duration) dur.textContent = fmt(au.duration);
    };
    var state = function (on) { ico.innerHTML = on ? PAUSE : PLAY; pb.setAttribute('aria-label', on ? 'Пауза' : 'Пусни записа'); };
    pb.addEventListener('click', function () {
      err.hidden = true;
      if (au.paused) { var r = au.play(); if (r && r.catch) r.catch(function () { err.hidden = false; }); }
      else au.pause();
    });
    seek.addEventListener('input', function () {
      dragging = true;
      seek.style.setProperty('--p', (seek.value / 10) + '%');
      if (au.duration) cur.textContent = fmt(seek.value / 1000 * au.duration);
    });
    seek.addEventListener('change', function () {
      dragging = false;
      if (au.duration) au.currentTime = seek.value / 1000 * au.duration;
      paint();
    });
    au.addEventListener('play', function () { state(true); });
    au.addEventListener('pause', function () { state(false); });
    au.addEventListener('ended', function () { state(false); au.currentTime = 0; paint(); });
    au.addEventListener('timeupdate', paint);
    au.addEventListener('loadedmetadata', paint);
    au.addEventListener('error', function () { err.hidden = false; state(false); });
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.metadata = new MediaMetadata({ title: document.body.getAttribute('data-title') || '', artist: 'д-р Красимир Кръчмаров', album: 'Между морето и сърцето', artwork: [{ src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png' }] }); } catch (e) {}
    }
  }

  // Размер на текста (запомня се на този телефон)
  var poem = document.getElementById('poem');
  if (poem) {
    var sc = [0.9, 1, 1.12, 1.26], n = 1;
    try { var v = localStorage.getItem('fs'); if (v !== null) n = Math.min(3, Math.max(0, Number(v) || 0)); } catch (e) {}
    var size = function () { poem.style.fontSize = 'calc(var(--bs) * ' + sc[n] + ')'; try { localStorage.setItem('fs', n); } catch (e) {} };
    size();
    document.getElementById('minus').addEventListener('click', function () { if (n > 0) { n--; size(); } });
    document.getElementById('plus').addEventListener('click', function () { if (n < 3) { n++; size(); } });
  }

  // Плавно появяване на стиховете
  var rv = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.15 });
    for (var r = 0; r < rv.length; r++) io.observe(rv[r]);
  } else {
    for (var q = 0; q < rv.length; q++) rv[q].classList.add('in');
  }
})();
