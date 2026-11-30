/* ============================================================
   천당 가고 · 천당 가개 — site.js
   채우는 곳: 아래 SITE 값만 바꾸면 링크가 연결됩니다.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 채우는 곳 ---------- */
  var SITE = {
    instagram: ''   /* 예: 'https://www.instagram.com/______/' — 비어 있으면 '주소 준비 중'으로 표시 */
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- header ---------- */
  var hdr = $('.hdr');
  function onScroll() {
    if (hdr) hdr.classList.toggle('is-stuck', window.scrollY > 20);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile nav ---------- */
  var mnav = $('#mnav');
  var menuBtn = $('.menu-btn');
  function setNav(open) {
    if (!mnav || !menuBtn) return;
    mnav.classList.toggle('on', open);
    mnav.setAttribute('aria-hidden', open ? 'false' : 'true');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setNav(!mnav.classList.contains('on')); });
  }
  if (mnav) {
    var mc = $('.close', mnav);
    if (mc) mc.addEventListener('click', function () { setNav(false); });
    $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  }

  /* ---------- reveal ---------- */
  var items = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- audio player ---------- */
  var audio = new Audio();
  audio.preload = 'none';

  var dock = $('#dock');
  var dockTitle = $('#dockTitle');
  var dockTime = $('#dockTime');
  var dockBar = $('#dockBar');
  var dockPp = $('#dockPp');
  var dockClose = $('#dockClose');
  var wave = $('#guideWave');
  var current = null;
  var hideTimer = null;

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60);
    var s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function btns() { return $$('[data-audio]'); }

  function paint() {
    var playing = !!current && !audio.paused;
    btns().forEach(function (b) {
      var on = playing && b.getAttribute('data-audio') === current;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (wave) wave.classList.toggle('on', playing);
    if (dockPp) {
      dockPp.innerHTML = '<svg aria-hidden="true"><use href="#' + (playing ? 'pa' : 'pl') + '"/></svg>';
      dockPp.setAttribute('aria-label', playing ? '일시정지' : '재생');
    }
  }

  function showDock(title) {
    if (!dock) return;
    if (dockTitle) dockTitle.textContent = title || '안내';
    dock.classList.add('on');
    clearTimeout(hideTimer);
  }

  function hideDock() {
    if (!dock) return;
    dock.classList.remove('on');
  }

  function fail() {
    if (dockTime) dockTime.textContent = '음성을 불러오지 못했습니다';
    current = null;
    paint();
    hideTimer = setTimeout(hideDock, 2600);
  }

  function toggle(btn) {
    var src = btn.getAttribute('data-audio');
    if (!src) return;
    stopPet();                       /* 하키·양양 소리와 겹치지 않게 */
    if (current === src) {
      if (audio.paused) {
        var p = audio.play();
        if (p && p.catch) p.catch(fail);
      } else {
        audio.pause();
      }
      return;
    }
    current = src;
    showDock(btn.getAttribute('data-title'));
    try {
      audio.src = src;
      audio.currentTime = 0;
    } catch (e) { /* noop */ }
    if (dockBar) dockBar.style.width = '0%';
    if (dockTime) dockTime.textContent = '0:00 / 0:00';
    var pr = audio.play();
    if (pr && pr.catch) pr.catch(fail);
  }

  btns().forEach(function (b) {
    b.addEventListener('click', function () { toggle(b); });
  });

  audio.addEventListener('play', paint);
  audio.addEventListener('pause', paint);
  audio.addEventListener('timeupdate', function () {
    if (dockBar) dockBar.style.width = (audio.duration ? (audio.currentTime / audio.duration) * 100 : 0) + '%';
    if (dockTime) dockTime.textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration);
  });
  audio.addEventListener('ended', function () {
    if (dockBar) dockBar.style.width = '100%';
    paint();
    hideTimer = setTimeout(function () {
      current = null;
      hideDock();
      paint();
    }, 1800);
  });
  audio.addEventListener('error', fail);

  if (dockPp) {
    dockPp.addEventListener('click', function () {
      if (!current) return;
      if (audio.paused) {
        var p = audio.play();
        if (p && p.catch) p.catch(fail);
      } else {
        audio.pause();
      }
    });
  }
  if (dockClose) {
    dockClose.addEventListener('click', function () {
      try { audio.pause(); audio.currentTime = 0; } catch (e) { /* noop */ }
      current = null;
      hideDock();
      paint();
    });
  }

  /* ---------- pet voices (하키 · 양양) ----------
     말풍선을 누르면 멍멍 / 야옹 + 인사가 재생됩니다.
     윤주의 안내 음성과는 절대 겹치지 않도록 서로 멈춰 줍니다. */
  var petBtns = $$('[data-sound]');
  var petPlayers = {};
  var petNow = null;

  petBtns.forEach(function (b) {
    var src = b.getAttribute('data-sound');
    if (!src || petPlayers[src]) return;
    var el = new Audio();
    el.preload = 'auto';
    el.src = src;
    el.addEventListener('ended', function () {
      if (petNow && petNow.el === el) { petNow = null; paintPet(); }
    });
    el.addEventListener('error', function () {
      if (petNow && petNow.el === el) { petNow = null; paintPet(); }
    });
    petPlayers[src] = el;
  });

  function paintPet() {
    petBtns.forEach(function (b) {
      var on = !!petNow && b.getAttribute('data-sound') === petNow.src;
      b.classList.toggle('is-playing', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function stopPet() {
    if (!petNow) return;
    var el = petNow.el;
    el.pause();
    try { el.currentTime = 0; } catch (e) { /* noop */ }
    petNow = null;
    paintPet();
  }

  function stopGuide() {
    if (!current) return;
    try { audio.pause(); audio.currentTime = 0; } catch (e) { /* noop */ }
    current = null;
    if (dockBar) dockBar.style.width = '0%';
    hideDock();
    paint();
  }

  function popBubble(btn) {
    btn.classList.remove('is-pop');
    void btn.offsetWidth;
    btn.classList.add('is-pop');
    setTimeout(function () { btn.classList.remove('is-pop'); }, 620);
  }

  petBtns.forEach(function (btn) {
    var src = btn.getAttribute('data-sound');
    var el = petPlayers[src];
    if (!el) return;
    btn.addEventListener('click', function () {
      stopGuide();                   /* 윤주 안내 음성이 재생 중이면 먼저 멈춤 */
      Object.keys(petPlayers).forEach(function (k) {
        var o = petPlayers[k];
        if (o === el) return;
        o.pause();
        try { o.currentTime = 0; } catch (e) { /* noop */ }
      });
      try { el.currentTime = 0; } catch (e) { /* noop */ }
      petNow = { el: el, src: src };
      paintPet();
      popBubble(btn);
      var pr = el.play();
      if (pr && pr.catch) pr.catch(function () { petNow = null; paintPet(); });
    });
  });

  /* ---------- room photo lightbox ---------- */
  (function () {
    var box = $('#shotbox');
    var img = $('#shotboxImg');
    var cap = $('#shotboxCap');
    var shots = $$('[data-shot]');
    if (!box || !img || !shots.length) return;
    var lastFocus = null;

    function openShot(btn) {
      var thumb = btn.querySelector('img');
      lastFocus = btn;
      img.setAttribute('src', btn.getAttribute('data-shot'));
      img.setAttribute('alt', thumb ? thumb.getAttribute('alt') || '' : '');
      if (cap) cap.textContent = btn.getAttribute('data-cap') || '';
      box.classList.add('on');
      box.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeShot() {
      if (!box.classList.contains('on')) return;
      box.classList.remove('on');
      box.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    shots.forEach(function (btn) {
      btn.addEventListener('click', function () { openShot(btn); });
    });
    box.addEventListener('click', function (e) { if (e.target === box) closeShot(); });
    var sx = $('#shotboxX');
    if (sx) sx.addEventListener('click', closeShot);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeShot();
    });
  })();

  /* ---------- hero 3D showcase ---------- */
  (function () {
    var art = document.getElementById('heroArt');
    var frame = document.getElementById('heroFrame');
    var canvas = document.getElementById('heroDust');
    if (!art || !frame) return;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    var ctx = null, W = 0, H = 0, parts = [];
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var tx = 0, ty = 0, cx = 0, cy = 0;
    var raf = null, visible = true, t0 = (window.performance && performance.now) ? performance.now() : 0;

    function seed() {
      var n = W < 420 ? 13 : 21;
      parts = [];
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 0.6 + Math.random() * 1.6,
          vy: -(0.05 + Math.random() * 0.15),
          vx: (Math.random() - 0.5) * 0.05,
          p: Math.random() * Math.PI * 2,
          sp: 0.5 + Math.random() * 1.1
        });
      }
    }

    function sizeCanvas() {
      if (!canvas) return;
      var r = frame.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx = canvas.getContext ? canvas.getContext('2d') : null;
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function drawDust(t) {
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var d = parts[i];
        d.y += d.vy;
        d.x += d.vx;
        if (d.y < -6) { d.y = H + 6; d.x = Math.random() * W; }
        if (d.x < -6) d.x = W + 6;
        if (d.x > W + 6) d.x = -6;
        var tw = 0.5 + 0.5 * Math.sin(t * 0.001 * d.sp + d.p);
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(228,203,152,' + (0.18 + 0.42 * tw).toFixed(3) + ')';
        ctx.fill();
      }
    }

    function loop(t) {
      raf = null;
      if (!visible || reduce) return;
      if (fine) {
        cx += (tx - cx) * 0.08;
        cy += (ty - cy) * 0.08;
        frame.style.transform = 'scale(1.042) rotateX(' + cx.toFixed(2) + 'deg) rotateY(' + cy.toFixed(2) + 'deg)';
      } else {
        tx *= 0.94;
        ty *= 0.94;
        var el = art.getBoundingClientRect();
        var vh = window.innerHeight || 720;
        var ph = (t - t0) / 1000;
        var floatY = Math.sin(ph * 0.9) * 4.5;
        var ry = Math.cos(ph * 0.55) * 2.2;
        var sc = Math.max(-1, Math.min(1, (vh * 0.55 - el.top) / (vh * 0.9)));
        var rx = -sc * 2.6 + Math.sin(ph * 0.7) * 0.9;
        frame.style.transform = 'scale(1.035) translate3d(0,' + floatY.toFixed(2) + 'px,0) rotateX(' + (rx + tx).toFixed(2) + 'deg) rotateY(' + (ry + ty).toFixed(2) + 'deg)';
      }
      drawDust(t);
      raf = requestAnimationFrame(loop);
    }

    function start() {
      if (reduce) return;
      if (!raf && visible) raf = requestAnimationFrame(loop);
    }
    function stop() {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
    }

    if (fine && !reduce) {
      frame.classList.add('is-live');
      art.addEventListener('pointermove', function (e) {
        var r = art.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        tx = -py * 7.2;
        ty = px * 8.4;
        var gl = document.getElementById('heroGlare');
        if (gl) {
          gl.style.setProperty('--gx', ((px + 0.5) * 100).toFixed(1) + '%');
          gl.style.setProperty('--gy', ((py + 0.5) * 100).toFixed(1) + '%');
        }
      });
      art.addEventListener('pointerleave', function () { tx = 0; ty = 0; });
    } else if (!reduce) {
      art.addEventListener('touchmove', function (e) {
        var tp = e.touches && e.touches[0];
        if (!tp) return;
        var r = art.getBoundingClientRect();
        tx = -((tp.clientY - r.top) / r.height - 0.5) * 4.5;
        ty = ((tp.clientX - r.left) / r.width - 0.5) * 5.5;
      }, { passive: true });
      art.addEventListener('touchend', function () { tx = 0; ty = 0; }, { passive: true });
    }

    sizeCanvas();
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function () { sizeCanvas(); });
      ro.observe(frame);
    } else {
      window.addEventListener('resize', sizeCanvas);
    }

    if ('IntersectionObserver' in window) {
      var hio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          visible = en.isIntersecting;
          if (visible) start(); else stop();
        });
      }, { threshold: 0.1 });
      hio.observe(art);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
    start();
  })();

  /* ---------- modal ---------- */
  var modal = $('#modal');
  var mK = $('#modalK');
  var mTitle = $('#modalTitle');
  var mBody = $('#modalBody');
  var mCta = $('#modalCta');
  var mOk = $('#modalOk');
  var lastFocus = null;

  function openModal(o) {
    if (!modal) return;
    lastFocus = document.activeElement;
    if (mK) mK.textContent = o.k || 'Cheondang';
    if (mTitle) mTitle.textContent = o.title || '';
    if (mBody) mBody.textContent = o.body || '';
    if (mCta) {
      mCta.textContent = o.ctaLabel || '쇼룸 보기';
      mCta.setAttribute('href', o.cta || '#showroom');
    }
    modal.classList.add('on');
    document.body.style.overflow = 'hidden';
    if (mOk) mOk.focus();
  }

  function closeModal() {
    if (!modal || !modal.classList.contains('on')) return;
    modal.classList.remove('on');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    var mx = $('#modalX');
    if (mx) mx.addEventListener('click', closeModal);
    if (mOk) mOk.addEventListener('click', closeModal);
    if (mCta) mCta.addEventListener('click', function () { closeModal(); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); setNav(false); }
  });

  /* ---------- shortform cards ---------- */
  $$('.reel .hit').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = btn.getAttribute('data-video');
      if (url) { window.open(url, '_blank', 'noopener'); return; }
      openModal({
        k: 'Shortform · 영상',
        title: btn.getAttribute('data-title') || '영상 링크 연결 예정',
        body: '이 영상은 아직 연결되어 있지 않습니다. 쇼츠·릴스 주소가 들어오면 이 카드를 누르는 즉시 새 창에서 재생됩니다. 그전까지는 촬영본 스틸컷만 보여 드립니다.',
        cta: btn.getAttribute('data-cta') || '#showroom',
        ctaLabel: btn.getAttribute('data-cta-label') || '쇼룸 보기'
      });
    });
  });

  /* ---------- product tags ---------- */
  $$('.ptag').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var url = btn.getAttribute('data-link');
      if (url) { window.open(url, '_blank', 'noopener'); return; }
      var note = btn.getAttribute('data-note');
      openModal({
        k: 'Product tag · 쿠팡 파트너스',
        title: btn.getAttribute('data-name') || '상품 태그',
        body: (note ? note + '. ' : '') + '쿠팡 파트너스 링크 연결 예정입니다. 지금은 상품 링크가 없어 새 창이 열리지 않고, 가격과 재고도 표시하지 않습니다. 링크를 채우면 이 태그를 누르는 즉시 새 창에서 상품 페이지로 이어집니다.',
        cta: '#showroom',
        ctaLabel: '쇼룸 보기'
      });
    });
  });

  /* ---------- inquiry note ---------- */
  var form = $('#noteForm');
  var outBox = $('#noteOut');
  var outText = $('#outText');
  var copyBtn = $('#copyBtn');
  var copyHint = $('#copyHint');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = ($('#f-name') && $('#f-name').value.trim()) || '';
      var pet = ($('#f-pet') && $('#f-pet').value.trim()) || '';
      var kind = ($('#f-kind') && $('#f-kind').value) || '스튜디오 촬영';
      var note = ($('#f-note') && $('#f-note').value.trim()) || '';

      if (!name && !note) {
        var n = $('#f-name');
        if (n) n.focus();
        return;
      }

      var lines = ['[천당 가고 · 천당 가개 — 촬영 문의]'];
      if (name) lines.push('성함: ' + name);
      if (pet) lines.push('아이: ' + pet);
      lines.push('원하는 촬영: ' + kind);
      if (note) {
        lines.push('');
        lines.push(note);
      }
      lines.push('');
      lines.push('— 천당 가고 · 천당 가개 홈페이지에서 작성');

      if (outText) outText.value = lines.join('\n');
      if (outBox) outBox.classList.add('on');
      if (copyBtn) copyBtn.hidden = false;
      if (copyHint) copyHint.textContent = '복사한 문장을 인스타그램 DM에 붙여 넣어 주세요.';
      if (outText) outText.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (!outText) return;
      var text = outText.value;
      var done = function () {
        copyBtn.textContent = '복사되었습니다';
        setTimeout(function () { copyBtn.textContent = '복사하기'; }, 2000);
      };
      var fallback = function () {
        try {
          outText.removeAttribute('readonly');
          outText.select();
          outText.setSelectionRange(0, 99999);
          document.execCommand('copy');
          outText.setAttribute('readonly', 'readonly');
          done();
        } catch (err) {
          if (copyHint) copyHint.textContent = '문장을 길게 눌러 직접 복사해 주세요.';
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else {
        fallback();
      }
    });
  }

  /* ---------- instagram link ---------- */
  if (SITE.instagram) {
    var ig = $('#igLine');
    if (ig) {
      ig.innerHTML = '<a href="' + SITE.instagram + '" target="_blank" rel="noopener"><b>인스타그램 DM</b></a>';
    }
  }
})();
