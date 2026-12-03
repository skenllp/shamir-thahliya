(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- music: starts on the "Tap to open" tap, toggle button controls it ---------- */
  var audio = $('#bgAudio'), abtn = $('#audioBtn'), fade;
  function setBtn(on) {
    abtn.setAttribute('aria-pressed', String(on));
    abtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  }
  function startMusic() {
    audio.volume = 0;
    var pr = audio.play();
    if (pr && pr.then) pr.then(function () {
      setBtn(true); clearInterval(fade);
      fade = setInterval(function () { audio.volume = Math.min(.6, audio.volume + .03); if (audio.volume >= .6) clearInterval(fade); }, 120);
    }, function () { setBtn(false); });
  }
  abtn.addEventListener('click', function () {
    if (audio.paused) { audio.volume = .6; audio.play().then(function () { setBtn(true); }, function () {}); }
    else { audio.pause(); setBtn(false); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && !audio.paused) { audio.pause(); setBtn(false); } });

  /* ---------- cover: opening video ---------- */
  var intro = $('#intro'), vid = $('#introVid'), opened = false, finished = false;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function enter() {
    document.body.classList.remove('locked');
    document.documentElement.classList.add('started');
    window.scrollTo(0, 0);
  }
  function finish() {
    if (finished) return;
    finished = true;
    intro.classList.add('opening');
    setTimeout(function () { document.documentElement.classList.add('started'); }, 350);
    setTimeout(function () { intro.classList.add('done'); enter(); try { vid.pause(); } catch (e) {} }, 1000);
  }
  function openCover() {
    if (opened || !intro) return;
    opened = true;
    startMusic();
    if (reduce) { finish(); return; }
    intro.classList.add('playing');
    $('#skipBtn').hidden = false;
    vid.addEventListener('ended', function () { setTimeout(finish, 900); });
    vid.addEventListener('error', finish);
    var pr = vid.play();
    if (pr && pr.catch) pr.catch(finish);
    setTimeout(finish, 14000);                       // safety net
  }
  if (intro) {
    $('#openBtn').addEventListener('click', openCover);
    $('#skipBtn').addEventListener('click', finish);
  } else { enter(); }

  /* ---------- scroll reveal ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- countdown ---------- */
  var target = new Date('2026-12-26T16:00:00+05:30');
  var d = $('#cd-d'), h = $('#cd-h'), m = $('#cd-m'), s = $('#cd-s'), timerId;
  function pad(n) { return String(n).padStart(2, '0'); }
  function tick() {
    var diff = target - new Date();
    if (diff <= 0) { clearInterval(timerId); $('#timer').hidden = true; $('#cd-done').hidden = false; return; }
    var t = Math.floor(diff / 1000);
    d.textContent = pad(Math.floor(t / 86400));
    h.textContent = pad(Math.floor(t % 86400 / 3600));
    m.textContent = pad(Math.floor(t % 3600 / 60));
    s.textContent = pad(t % 60);
  }
  tick(); timerId = setInterval(tick, 1000);

  /* ---------- add to calendar ---------- */
  $('#calBtn').addEventListener('click', function () {
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Shamir and Thahliya//Nikah//EN', 'BEGIN:VEVENT',
      'UID:nikah-20261226@shamir-thahliya', 'DTSTAMP:20260101T000000Z',
      'DTSTART:20261226T103000Z', 'DTEND:20261226T123000Z',
      'SUMMARY:Nikah of Shamir Ashraf & Thahliya Haris',
      'LOCATION:Puthiya Palli\\, Kanhirode\\, Kudukkimotta',
      'DESCRIPTION:Directions: https://maps.app.goo.gl/mjhNUjpUNkHUqvSq9',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'nikah-shamir-thahliya.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  /* ---------- share ---------- */
  var toast = $('#toast');
  function say(t) { toast.textContent = t; setTimeout(function () { toast.textContent = ''; }, 3000); }
  function shareIt() {
    var data = { title: 'Shamir Ashraf & Thahliya Haris | Wedding Invitation', text: 'You are invited to the wedding of Shamir & Thahliya — 26 December 2026.', url: location.href };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(data.url).then(function () { say('Link copied'); }, wa);
    } else { wa(); }
    function wa() { window.open('https://wa.me/?text=' + encodeURIComponent(data.text + ' ' + data.url), '_blank', 'noopener'); }
  }
  $('#shareBtn').addEventListener('click', shareIt);
  $('#fabShare').addEventListener('click', shareIt);

  /* ---------- back to top ---------- */
  var top = $('#fabTop');
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  window.addEventListener('scroll', function () { top.classList.toggle('show', window.scrollY > innerHeight * 0.8); }, { passive: true });
})();
