/* ============================================================
   말로 듣는 AI 안내원 — 공용 위젯 (Premium Web Kit)
   · 외부 라이브러리 0개, 단독 동작
   · 페이지에서 window.AI_ASSISTANT 설정만 바꾸면 업종별로 재사용
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.AI_ASSISTANT || {};
  var NAME = CFG.name || 'AI 안내원';
  var SUB = CFG.sub || '음성으로 안내합니다';
  var BRAND = CFG.brand || '';
  var GREETING = CFG.greeting || '안녕하세요. 궁금하신 점을 말씀해 주시면 바로 안내해 드릴게요.';
  var QA = CFG.qa || [];
  var HINT = CFG.hint || '말로 물어보세요';
  var TEASER = CFG.teaser || '말로 물어보세요';
  var FALLBACK = CFG.fallback || '그 부분은 제가 정확히 안내드리기 어려워요. 전화로 여쭤보시면 바로 확인해 드립니다.';
  var THEME = CFG.theme || {};
  var accent = THEME.accent || '#1c4b3c';
  var accentSoft = THEME.accentSoft || 'rgba(28,75,60,.10)';
  var ink = THEME.ink || '#17201c';
  var paper = THEME.paper || '#ffffff';
  var font = THEME.font || "'Pretendard','Apple SD Gothic Neo','Noto Sans KR','Noto Sans CJK KR','Malgun Gothic',sans-serif";

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 스타일 ---------- */
  var css = [
    '.aiw{position:fixed;right:22px;bottom:22px;z-index:2147482000;font-family:' + font + ';color:' + ink + '}',
    '.aiw *{box-sizing:border-box}',
    '.aiw [hidden]{display:none!important}',
    '.aiw-launch{display:flex;align-items:center;gap:11px;border:0;cursor:pointer;background:' + accent + ';color:#fff;border-radius:999px;padding:13px 20px 13px 15px;box-shadow:0 14px 34px rgba(16,26,22,.22),0 2px 6px rgba(16,26,22,.12);font:inherit;font-size:15px;font-weight:700;letter-spacing:-.01em;transition:transform .25s cubic-bezier(.22,.8,.3,1),box-shadow .25s}',
    '.aiw-launch:hover{transform:translateY(-2px);box-shadow:0 18px 40px rgba(16,26,22,.28)}',
    '.aiw-launch:focus-visible{outline:3px solid #d9b66b;outline-offset:3px}',
    '.aiw-launch .bars{display:flex;align-items:center;gap:2.5px;height:18px}',
    '.aiw-launch .bars i{display:block;width:2.5px;border-radius:2px;background:#fff;height:6px;opacity:.9}',
    '.aiw-launch .bars i:nth-child(2){height:12px}.aiw-launch .bars i:nth-child(3){height:17px}.aiw-launch .bars i:nth-child(4){height:10px}.aiw-launch .bars i:nth-child(5){height:5px}',
    '.aiw.playing .aiw-launch .bars i,.aiw.open .aiw-launch .bars i{animation:aiwbar 1s ease-in-out infinite}',
    '.aiw .aiw-launch .bars i:nth-child(2){animation-delay:.12s}.aiw .aiw-launch .bars i:nth-child(3){animation-delay:.24s}.aiw .aiw-launch .bars i:nth-child(4){animation-delay:.36s}.aiw .aiw-launch .bars i:nth-child(5){animation-delay:.48s}',
    '@keyframes aiwbar{0%,100%{transform:scaleY(.45)}50%{transform:scaleY(1.25)}}',
    '.aiw-teaser{position:absolute;right:6px;bottom:64px;background:' + paper + ';color:' + ink + ';border-radius:16px 16px 4px 16px;padding:11px 15px;font-size:14px;font-weight:700;line-height:1.35;box-shadow:0 10px 26px rgba(16,26,22,.18);white-space:nowrap;opacity:0;transform:translateY(6px);transition:.4s;pointer-events:none}',
    '.aiw-teaser.show{opacity:1;transform:none}',
    '.aiw-teaser small{display:block;font-weight:500;color:#7b857f;font-size:12px;margin-top:2px}',
    /* panel */
    '.aiw-panel{position:absolute;right:0;bottom:0;width:392px;padding:0;max-width:calc(100vw - 32px);background:' + paper + ';border-radius:26px;box-shadow:0 30px 90px rgba(12,20,16,.32),0 4px 16px rgba(12,20,16,.12);overflow:hidden;transform-origin:100% 100%;display:none}',
    '.aiw.open .aiw-panel{display:block;animation:aiwIn .38s cubic-bezier(.2,.9,.25,1)}',
    '@keyframes aiwIn{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}',
    '.aiw-head{display:flex;align-items:center;gap:10px;padding:15px 16px 13px 18px;border-bottom:1px solid rgba(23,32,28,.08)}',
    '.aiw-mark{width:34px;height:34px;border-radius:12px;background:' + accentSoft + ';display:grid;place-items:center;flex:0 0 auto}',
    '.aiw-mark span{width:10px;height:10px;border-radius:50%;background:' + accent + ';box-shadow:0 0 0 4px ' + accentSoft + '}',
    '.aiw-t{line-height:1.2;flex:1;min-width:0}',
    '.aiw-t b{display:block;font-size:15px;letter-spacing:-.01em}',
    '.aiw-t small{display:block;font-size:11.5px;color:#7b857f;margin-top:2px;letter-spacing:0}',
    '.aiw-x{border:0;background:transparent;width:34px;height:34px;border-radius:50%;cursor:pointer;color:#6b756f;font-size:18px;line-height:1;display:grid;place-items:center}',
    '.aiw-x:hover{background:rgba(23,32,28,.06)}',
    /* stage */
    '.aiw-stage{padding:22px 20px 16px;background:linear-gradient(180deg,' + accentSoft + ',rgba(255,255,255,0) 72%)}',
    '.aiw-orb{position:relative;width:96px;height:96px;margin:0 auto 16px;display:grid;place-items:center}',
    '.aiw-orb .ring{position:absolute;inset:0;border-radius:50%;border:1px solid ' + accent + ';opacity:.18}',
    '.aiw.playing .aiw-orb .ring{animation:aiwpulse 1.8s ease-out infinite}',
    '.aiw.playing .aiw-orb .ring:nth-child(2){animation-delay:.6s}.aiw.playing .aiw-orb .ring:nth-child(3){animation-delay:1.2s}',
    '@keyframes aiwpulse{0%{transform:scale(.62);opacity:.38}100%{transform:scale(1.35);opacity:0}}',
    '.aiw-orb .core{width:60px;height:60px;border-radius:50%;background:radial-gradient(120% 120% at 30% 25%,#ffffff 0%,' + accentSoft + ' 42%,' + accent + ' 130%);box-shadow:inset 0 2px 8px rgba(255,255,255,.6),0 8px 22px ' + accentSoft + ';display:grid;place-items:center}',
    '.aiw-orb .core i{width:3px;border-radius:2px;background:' + accent + ';display:inline-block;margin:0 1.6px;height:9px;opacity:.85}',
    '.aiw.playing .aiw-orb .core i{animation:aiwbar .85s ease-in-out infinite}',
    '.aiw.playing .aiw-orb .core i:nth-child(2){animation-delay:.15s}.aiw.playing .aiw-orb .core i:nth-child(3){animation-delay:.3s}.aiw.playing .aiw-orb .core i:nth-child(4){animation-delay:.45s}',
    '.aiw-sub{min-height:74px;font-size:16.5px;line-height:1.62;letter-spacing:-.015em;text-align:center;color:' + ink + ';word-break:keep-all;font-weight:500}',
    '.aiw-sub b{font-weight:800}',
    '.aiw-heard{text-align:center;font-size:12px;color:#8a948d;margin-top:6px;min-height:16px}',
    '.aiw-controls{display:flex;align-items:center;justify-content:center;gap:10px;padding:6px 0 4px}',
    '.aiw-btn{border:1px solid rgba(23,32,28,.14);background:' + paper + ';color:' + ink + ';border-radius:999px;padding:9px 15px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:7px;transition:.2s}',
    '.aiw-btn:hover{border-color:' + accent + ';color:' + accent + '}',
    '.aiw-btn.primary{background:' + accent + ';border-color:' + accent + ';color:#fff}',
    '.aiw-btn.primary:hover{filter:brightness(1.08);color:#fff}',
    '.aiw-btn[disabled]{opacity:.4;cursor:not-allowed}',
    '.aiw-btn svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
    '.aiw-btn.listening{border-color:#c0392b;color:#c0392b;animation:aiwlisten 1.2s ease-in-out infinite}',
    '@keyframes aiwlisten{50%{box-shadow:0 0 0 7px rgba(192,57,43,.12)}}',
    /* chips */
    '.aiw-chips{display:flex;flex-wrap:wrap;gap:7px;padding:12px 18px 18px}',
    '.aiw-chips button{border:1px solid rgba(23,32,28,.12);background:rgba(255,255,255,.7);color:#33413a;border-radius:999px;padding:8px 13px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;letter-spacing:-.01em;transition:.18s}',
    '.aiw-chips button:hover{background:' + accent + ';border-color:' + accent + ';color:#fff}',
    '.aiw-foot{display:flex;align-items:center;gap:6px;justify-content:center;padding:0 18px 14px;font-size:11px;color:#98a19b;letter-spacing:0}',
    /* toast */
    '.aiw-toast{position:fixed;left:50%;top:18px;transform:translate(-50%,-10px);z-index:2147483001;background:#1d2622;color:#fff;font-size:13px;padding:10px 15px;border-radius:12px;opacity:0;transition:.25s;pointer-events:none;max-width:300px;text-align:center;line-height:1.45}',
    '.aiw-toast.show{opacity:1;transform:translate(-50%,0)}',
    /* mobile */
    '@media (max-width:640px){',
    'html.aiw-lock{overflow:hidden}',
    '.aiw{right:14px;bottom:14px}',
    '.aiw-launch{padding:12px 17px 12px 13px;font-size:14px}',
    '.aiw-panel{position:fixed;left:0;right:0;bottom:0;width:auto;max-width:none;border-radius:24px 24px 0 0;max-height:86vh;overflow:auto}',
    '.aiw-stage{padding:18px 18px 10px}',
    '.aiw-orb{width:80px;height:80px;margin-bottom:12px}.aiw-orb .core{width:52px;height:52px}',
    '.aiw-sub{font-size:16px;min-height:66px}',
    '.aiw-teaser{right:0;bottom:62px}',
    '}',
    '@media (prefers-reduced-motion: reduce){.aiw *{animation:none!important;transition:none!important}}'
  ].join('');

  var styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  /* ---------- 마크업 ---------- */
  var wrap = document.createElement('div');
  wrap.className = 'aiw';
  wrap.innerHTML = [
    '<div class="aiw-teaser" data-teaser><span data-teaser-text></span><small>이어폰 없이도 들려요</small></div>',
    '<div class="aiw-panel" role="dialog" aria-modal="false" aria-label="' + esc(NAME) + ' 음성 안내" data-panel>',
    '  <div class="aiw-head">',
    '    <span class="aiw-mark" aria-hidden="true"><span></span></span>',
    '    <span class="aiw-t"><b>' + esc(NAME) + '</b><small data-status>' + esc(SUB) + '</small></span>',
    '    <button class="aiw-x" type="button" data-close aria-label="안내 창 닫기">✕</button>',
    '  </div>',
    '  <div class="aiw-stage">',
    '    <div class="aiw-orb" aria-hidden="true"><span class="ring"></span><span class="ring"></span><span class="ring"></span>',
    '      <span class="core"><i></i><i></i><i></i><i></i></span></div>',
    '    <p class="aiw-sub" data-sub aria-live="polite">' + esc(GREETING) + '</p>',
    '    <p class="aiw-heard" data-heard></p>',
    '    <div class="aiw-controls">',
    '      <button class="aiw-btn primary" type="button" data-play><svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>다시 듣기</button>',
    '      <button class="aiw-btn" type="button" data-mic><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>말로 묻기</button>',
    '      <button class="aiw-btn" type="button" data-stop hidden><svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>멈춤</button>',
    '    </div>',
    '  </div>',
    '  <div class="aiw-chips" data-chips></div>',
    '  <div class="aiw-foot">' + esc(BRAND ? BRAND + ' · ' : '') + 'AI 음성 안내 시안</div>',
    '</div>',
    '<button class="aiw-launch" type="button" data-launch aria-expanded="false" aria-label="' + esc(NAME) + ' 열기">',
    '  <span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' + esc(HINT) + '</button>'
  ].join('\n');
  document.body.appendChild(wrap);

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var $ = function (sel) { return wrap.querySelector(sel); };
  var launch = $('[data-launch]'), panel = $('[data-panel]'), subEl = $('[data-sub]'),
      heardEl = $('[data-heard]'), statusEl = $('[data-status]'), chipsEl = $('[data-chips]'),
      teaser = $('[data-teaser]'), playBtn = $('[data-play]'), micBtn = $('[data-mic]'),
      stopBtn = $('[data-stop]'), closeBtn = $('[data-close]');

  teaser.querySelector('[data-teaser-text]').textContent = TEASER;

  /* ---------- 칩 ---------- */
  QA.forEach(function (item, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = item.label;
    b.addEventListener('click', function () { answer(item, item.label); });
    chipsEl.appendChild(b);
  });

  /* ---------- 음성 ---------- */
  var synth = window.speechSynthesis || null;
  var voices = [];
  var current = null, typeTimer = null, shownChars = 0, fullText = '';

  function refreshVoices() {
    if (!synth) return;
    voices = synth.getVoices() || [];
  }
  refreshVoices();
  if (synth) {
    if (synth.addEventListener) synth.addEventListener('voiceschanged', refreshVoices);
    else synth.onvoiceschanged = refreshVoices;
  }

  function pickVoice() {
    if (!voices.length) refreshVoices();
    var ko = voices.filter(function (v) { return /^ko/i.test(v.lang || ''); });
    if (!ko.length) return null;
    var prefer = ['yuna', '유나', 'heami', 'sunhi', 'sora', 'google 한국', 'google korean', 'samsung'];
    for (var p = 0; p < prefer.length; p++) {
      for (var i = 0; i < ko.length; i++) {
        if ((ko[i].name || '').toLowerCase().indexOf(prefer[p]) > -1) return ko[i];
      }
    }
    return ko[0];
  }

  function setState(state) {
    wrap.classList.toggle('playing', state === 'speaking');
    wrap.classList.toggle('listening', state === 'listening');
    playBtn.disabled = false;
    if (state === 'speaking') {
      statusEl.textContent = '안내 중 · ' + (SUB || '');
      stopBtn.hidden = false;
    } else if (state === 'listening') {
      statusEl.textContent = '듣는 중 · 말씀해 주세요';
      stopBtn.hidden = false;
    } else {
      statusEl.textContent = SUB || '';
      stopBtn.hidden = true;
    }
  }

  function showText(text) {
    fullText = text;
    shownChars = 0;
    subEl.textContent = '';
  }

  function revealTo(n) {
    if (!fullText) return;
    n = Math.max(0, Math.min(fullText.length, n));
    if (n <= shownChars) return;
    shownChars = n;
    subEl.textContent = fullText.slice(0, n);
  }

  function speak(text, opts) {
    showText(text);
    setState('speaking');
    if (!synth) {
      revealTo(text.length);
      setState('idle');
      toast('이 브라우저에서는 소리가 나지 않아 글자로 안내합니다.');
      return;
    }
    try { synth.cancel(); } catch (e) {}
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }

    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    var v = pickVoice();
    if (v) u.voice = v;
    u.rate = (opts && opts.rate) || 0.96;
    u.pitch = 1.02;
    u.volume = 1;

    var started = false;
    var fallback = function () {
      if (typeTimer) clearInterval(typeTimer);
      // 대략 초당 5.2자 속도로 글자 노출 (경계 이벤트가 없을 때)
      typeTimer = setInterval(function () {
        revealTo(shownChars + 1);
        if (shownChars >= fullText.length) { clearInterval(typeTimer); typeTimer = null; }
      }, 175);
    };

    u.onstart = function () {
      started = true;
      if (reduce) { revealTo(text.length); return; }
      setTimeout(function () { if (shownChars === 0) fallback(); }, 900);
    };
    u.onboundary = function (e) {
      if (e && typeof e.charIndex === 'number') {
        if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
        revealTo(e.charIndex + (e.charLength || 1));
      }
    };
    u.onend = function () {
      if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
      revealTo(fullText.length);
      setState('idle');
      current = null;
    };
    u.onerror = function () {
      if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
      revealTo(fullText.length);
      setState('idle');
      current = null;
      if (!started) toast('소리 재생이 막혀 있어 글자로 안내합니다.');
    };

    current = u;
    // iOS: cancel 직후 바로 speak 하면 무시되는 경우가 있어 살짝 지연
    setTimeout(function () { try { synth.speak(u); } catch (e) { u.onerror && u.onerror(); } }, 60);
  }

  function stopAll() {
    if (synth) { try { synth.cancel(); } catch (e) {} }
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
    if (fullText) revealTo(fullText.length);
    if (rec) { try { rec.abort(); } catch (e) {} rec = null; }
    setState('idle');
  }

  /* ---------- 질문 매칭 ---------- */
  function norm(s) {
    return String(s).toLowerCase().replace(/[\s.,!?~"'“”‘’·…\-()]/g, '');
  }
  function findAnswer(text) {
    var q = norm(text), best = null, bestScore = 0;
    QA.forEach(function (item) {
      var score = 0;
      (item.keys || []).forEach(function (k) {
        if (q.indexOf(norm(k)) > -1) score += norm(k).length;
      });
      if (score > bestScore) { bestScore = score; best = item; }
    });
    return bestScore > 0 ? best : null;
  }

  function answer(item, saidLabel) {
    heardEl.textContent = saidLabel ? '“' + saidLabel + '”' : '';
    speak(item.a);
  }

  /* ---------- 마이크 ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var rec = null;

  micBtn.addEventListener('click', function () {
    if (rec) { stopAll(); return; }
    if (!SR) {
      toast('이 브라우저는 음성 입력을 지원하지 않아요. 아래 질문 버튼을 눌러 주세요.');
      return;
    }
    stopAll();
    try {
      rec = new SR();
      rec.lang = 'ko-KR';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = function () { setState('listening'); micBtn.classList.add('listening'); heardEl.textContent = ''; };
      rec.onresult = function (e) {
        var said = (e.results && e.results[0] && e.results[0][0]) ? e.results[0][0].transcript : '';
        rec = null;
        micBtn.classList.remove('listening');
        if (!said) { toast('잘 못 들었어요. 다시 한 번 말씀해 주세요.'); setState('idle'); return; }
        heardEl.textContent = '들은 말 · “' + said + '”';
        var hit = findAnswer(said);
        if (hit) speak(hit.a);
        else speak(FALLBACK);
      };
      rec.onerror = function (ev) {
        rec = null;
        micBtn.classList.remove('listening');
        setState('idle');
        if (ev && ev.error === 'not-allowed') toast('마이크 권한이 꺼져 있어요. 주소창의 자물쇠에서 허용해 주세요.');
        else if (ev && ev.error === 'no-speech') toast('잘 못 들었어요. 다시 한 번 말씀해 주세요.');
        else toast('음성 입력이 잠시 막혔어요. 아래 버튼으로 물어봐 주세요.');
      };
      rec.onend = function () {
        rec = null;
        micBtn.classList.remove('listening');
        if (!wrap.classList.contains('playing')) setState('idle');
      };
      rec.start();
    } catch (err) {
      rec = null;
      micBtn.classList.remove('listening');
      toast('음성 입력을 시작하지 못했어요. 아래 버튼으로 물어봐 주세요.');
    }
  });

  /* ---------- 열기/닫기 ---------- */
  var opened = false;
  function open() {
    if (opened) return;
    opened = true;
    wrap.classList.add('open');
    launch.setAttribute('aria-expanded', 'true');
    teaser.classList.remove('show');
    document.documentElement.classList.add('aiw-lock');
    // 첫 실행: 인사말을 글로 먼저 보여주고, 소리는 사용자가 버튼을 누를 때
    subEl.textContent = GREETING;
    setTimeout(function () { try { closeBtn.focus({ preventScroll: true }); } catch (e) {} }, 50);
  }
  function close() {
    if (!opened) return;
    opened = false;
    wrap.classList.remove('open');
    launch.setAttribute('aria-expanded', 'false');
    stopAll();
    try { launch.focus({ preventScroll: true }); } catch (e) {}
  }

  launch.addEventListener('click', function () {
    if (opened) close(); else open();
  });
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && opened) close();
  });
  playBtn.addEventListener('click', function () {
    var hit = findAnswer(subEl.textContent) || QA[0];
    speak(hit ? hit.a : GREETING);
  });
  stopBtn.addEventListener('click', stopAll);

  /* 바깥 클릭 시 닫기 (모바일에서는 패널 밖) */
  document.addEventListener('click', function (e) {
    if (opened && !wrap.contains(e.target)) close();
  });

  /* ---------- 티저 ---------- */
  setTimeout(function () {
    if (opened) return;
    teaser.classList.add('show');
    setTimeout(function () { teaser.classList.remove('show'); }, 9000);
  }, 4200);

  /* ---------- 토스트 ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'aiw-toast';
      wrap.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3600);
  }

  /* 페이지 어디서든 열기: <a data-ai-open> 또는 onclick="window.AIWidget.open()" */
  window.AIWidget = { open: open, close: close, ask: function (label) {
    open();
    var hit = null;
    QA.forEach(function (q) { if (q.label === label) hit = q; });
    if (hit) answer(hit, label);
  } };

  document.querySelectorAll('[data-ai-open]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var label = el.getAttribute('data-ai-open');
      if (label) window.AIWidget.ask(label); else open();
    });
  });
})();
