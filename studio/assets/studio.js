/* 결 GYEOL — site behaviour */
(function () {
  'use strict';
  var MODE = document.body.getAttribute('data-mode') || 'web';
  var KAKAO = document.body.getAttribute('data-kakao-url') || '#';
  var KAKAO_ID = document.body.getAttribute('data-kakao') || '';

  /* ---------- header ---------- */
  var header = document.querySelector('header');
  var onScroll = function () {
    if (window.scrollY > 24) header.classList.add('stuck');
    else header.classList.remove('stuck');
    updateHeaderTheme();
  };
  var darkBlocks = document.querySelectorAll('.hero, .dark');
  var updateHeaderTheme = function () {
    var probe = 86;
    var el = document.elementFromPoint(Math.round(window.innerWidth / 2), probe);
    var dark = false;
    while (el && el !== document.body) {
      if (el.classList && (el.classList.contains('dark') || el.classList.contains('hero'))) { dark = true; break; }
      el = el.parentElement;
    }
    header.classList.toggle('on-dark', dark);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateHeaderTheme);
  onScroll();

  /* ---------- mobile menu ---------- */
  var mnav = document.querySelector('.mnav');
  var openBtn = document.querySelector('.menu-btn');
  if (openBtn && mnav) {
    openBtn.addEventListener('click', function () {
      mnav.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
    var closeBtn = mnav.querySelector('.close');
    var close = function () {
      mnav.classList.remove('open');
      document.body.style.overflow = '';
    };
    if (closeBtn) closeBtn.addEventListener('click', close);
    mnav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- hero deck ---------- */
  var deck = document.querySelector('.deck');
  if (deck) {
    var cards = Array.prototype.slice.call(deck.querySelectorAll('.deck-card'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('.deck-dots button'));
    var i = 0, timer = null;
    var paint = function () {
      cards.forEach(function (c, n) {
        c.classList.remove('on', 'prev', 'next');
        if (n === i) c.classList.add('on');
        else if (n === (i - 1 + cards.length) % cards.length) c.classList.add('prev');
        else c.classList.add('next');
      });
      dots.forEach(function (d, n) { d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
    };
    var go = function (n) { i = (n + cards.length) % cards.length; paint(); };
    var play = function () {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timer = setInterval(function () { go(i + 1); }, 4800);
    };
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    dots.forEach(function (d, n) {
      d.addEventListener('click', function () { stop(); go(n); play(); });
    });
    deck.addEventListener('mouseenter', stop);
    deck.addEventListener('mouseleave', play);
    paint();
    if (window.matchMedia('(max-width:900px)').matches) {
      /* mobile: first card only, no rotation */
      dots.forEach(function (d) { d.style.display = 'none'; });
    } else {
      play();
    }
  }

  /* ---------- showroom filter ---------- */
  var filters = document.querySelectorAll('.filters button');
  var works = document.querySelectorAll('.work');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      filters.forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      var f = b.getAttribute('data-filter');
      works.forEach(function (w) {
        var cats = (w.getAttribute('data-cat') || '').split(' ');
        w.classList.toggle('hide', f !== 'all' && cats.indexOf(f) === -1);
      });
    });
  });

  /* ---------- quote composer ---------- */
  var form = document.getElementById('quoteForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('f-name').value || '').trim();
      var field = document.getElementById('f-field').value;
      var need = (document.getElementById('f-need').value || '').trim();
      var lines = [];
      lines.push('[무료 시안 신청]');
      if (name) lines.push('성함: ' + name);
      lines.push('업종: ' + field);
      if (need) lines.push('필요한 것: ' + need);
      lines.push('─ 결(GYEOL) 홈페이지에서 작성');
      var text = lines.join('\n');
      document.getElementById('outText').textContent = text;
      var out = document.getElementById('formOut');
      out.classList.add('on');
      var link = document.getElementById('outKakao');
      if (link) link.href = KAKAO;
      document.getElementById('outText').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });

    var copyBtn = document.getElementById('copyOut');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var t = document.getElementById('outText').textContent;
        var done = function () { copyBtn.textContent = '복사되었습니다'; setTimeout(function () { copyBtn.textContent = '문구 복사'; }, 2200); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(t).then(done, function () { fallback(t, done); });
        } else fallback(t, done);
      });
    }
  }

  var idBtn = document.getElementById('copyKakao');
  if (idBtn) {
    idBtn.addEventListener('click', function () {
      var done = function () { idBtn.textContent = KAKAO_ID + ' 복사됨'; setTimeout(function () { idBtn.textContent = '카톡 ID ' + KAKAO_ID + ' 복사'; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(KAKAO_ID).then(done, function () { fallback(KAKAO_ID, done); });
      } else fallback(KAKAO_ID, done);
    });
  }

  function fallback(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (err) { /* ignore */ }
    document.body.removeChild(ta);
  }


  /* ---------- free checklist copy ---------- */
  var checkBtn = document.getElementById('copyCheck');
  if (checkBtn) {
    var CHECK_TEXT = [
      '[홈페이지 맡기기 전 체크리스트 · 결 GYEOL]',
      '',
      '1. 첫 화면 3초 — 낯선 사람이 첫 화면만 보고 무엇을 하는 곳인지, 오늘 무엇을 할 수 있는지 알 수 있나요?',
      '2. 질문 다섯 개 — 주차, 가격, 진료·영업 시간, 예약 방법, 오시는 길에 화면 안에서 답이 되나요?',
      '3. 연락 두 갈래 — 전화를 못 받는 시간에도 문의가 남는 통로(카톡·폼·예약·AI)가 있나요?',
      '',
      '셋 다 예라면 지금 사이트도 충분합니다. 하나라도 아니라면, 그때 이야기하시면 됩니다.',
      '결 GYEOL — 결은 다르게, 기준은 높게.'
    ].join('\n');
    checkBtn.addEventListener('click', function () {
      var done = function () { checkBtn.textContent = '복사되었습니다'; setTimeout(function () { checkBtn.textContent = '체크리스트 복사'; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(CHECK_TEXT).then(done, function () { fallback(CHECK_TEXT, done); });
      } else fallback(CHECK_TEXT, done);
    });
  }

  /* ---------- AI 안내원 ---------- */
  var panel = document.getElementById('aiPanel');
  var launch = document.getElementById('aiLaunch');
  var heroVoice = document.getElementById('heroVoice');
  var body = document.getElementById('aiBody');
  var input = document.getElementById('aiInput');
  var sendBtn = document.getElementById('aiSend');
  var micBtn = document.getElementById('aiMic');
  var soundBtn = document.getElementById('aiSound');
  var chips = document.getElementById('aiChips');
  var bar = document.getElementById('aiAudioBar');
  var barLabel = document.getElementById('aiAudioLabel');
  var barToggle = document.getElementById('aiAudioToggle');
  var barRestart = document.getElementById('aiAudioRestart');
  var barProg = document.getElementById('aiAudioProg');
  var soundOn = true;
  var started = false;

  /* 사전 생성 음성(성우급 MP3) — edge-tts ko-KR-SunHiNeural, rate -10% */
  var CLIPS = {
    intro:     { src: 'assets/audio/intro.mp3',          label: '결 첫 인사' },
    price:     { src: 'assets/audio/price.mp3',          label: '견적과 제작 기간' },
    ai_staff:  { src: 'assets/audio/ai_staff.mp3',       label: '말로 답하는 AI 점원' },
    pwa:       { src: 'assets/audio/pwa.mp3',            label: '1초 앱(PWA)' },
    check:     { src: 'assets/audio/check.mp3',          label: '맡기기 전 체크리스트' },
    contact:   { src: MODE === 'soomgo' ? 'assets/audio/contact_soomgo.mp3' : 'assets/audio/contact.mp3', label: '무료 시안 신청 방법' }
  };
  /* 음성 파일을 못 불러올 때만 쓰는 대체 문장 */
  var CLIP_TEXT = {
    intro: '안녕하세요, 결입니다. 업종마다 다른 결을 살려, 손님이 스스로 납득하고 문의하게 만드는 웹 스튜디오입니다. 상담 다음 날 1페이지 시안을 먼저 보여 드립니다.',
    price: '기본형 15만 원부터, 델럭스 25만 원부터, 프리미엄 40만 원부터입니다. 월 관리는 3만 원부터이고, 자료가 준비되면 3일에서 4일이면 납품합니다. 무료 시안은 상담 다음 날 드립니다.',
    ai_staff: '홈페이지 안에서 손님 질문에 목소리로 답하는 안내원입니다. 전화를 대신 받는 서비스는 아니고, 홈페이지에 들어온 손님의 질문에 답합니다.',
    pwa: '앱스토어 심사 없이 홈 화면에 설치되는 1초 앱입니다. 공지와 쿠폰을 알림으로 보낼 수 있습니다.',
    check: '첫 화면이 3초 안에 설명되는지, 손님이 전화로 묻는 다섯 가지에 화면 안에서 답이 되는지, 전화를 못 받을 때도 문의가 남는지. 세 가지만 확인해 보세요.',
    contact: '업종과 가게 이름만 알려 주시면 됩니다. 상담 다음 날 1페이지 시안을 만들어 드리고, 계약 전에는 비용이 없습니다.'
  };

  var INTRO_TEXT = MODE === 'soomgo'
    ? '안녕하세요, 결의 안내원입니다. 업종마다 다른 결을 살려 손님이 스스로 납득하고 문의하게 만드는 웹 스튜디오예요. 병원은 신뢰를, 법무는 근거를, 매장은 그 공기를 화면에 담습니다. 이 페이지는 숨고 제출용이라 연락처 없이 포트폴리오와 견적만 보실 수 있습니다. 궁금한 점은 아래에서 눌러 들으시거나, 숨고 메시지로 남겨 주세요.'
    : '안녕하세요, 결의 안내원입니다. AI로 찍어낸 흔한 홈페이지가 아니라, 업종마다 다른 결을 살려 손님이 스스로 납득하고 문의하게 만드는 웹 스튜디오예요. 병원은 신뢰를, 법무는 근거를, 매장은 그 공기를 화면에 담습니다. 상담 다음 날 1페이지 시안을 먼저 보여 드리고, 마음에 드실 때 시작하시면 됩니다. 궁금한 점은 이 창에 말로 물어보세요.';

  var KB = [
    { k: ['견적', '가격', '비용', '얼마', '금액', 'price', 'cost'], clip: 'price',
      a: 'STANDARD 15만 원부터, DELUXE 25만 원부터, PREMIUM 40만 원부터입니다. 월 관리는 3만 원부터이고, 실제 금액은 페이지 수와 기능을 보고 무료 시안 단계에서 확정해 드립니다.' },
    { k: ['기간', '얼마나', '며칠', '언제', '납품', '빨리', 'speed'], clip: 'price',
      a: '자료가 준비되면 3~4일입니다. 사진과 문구가 없으시면 저희가 정리하는 시간이 하루쯤 더 필요합니다. 급하시면 원페이지 초안을 이틀 안에 드리는 일정도 가능합니다.' },
    { k: ['ai', '점원', '안내원', '음성', '목소리', '말로', '챗봇'], clip: 'ai_staff',
      a: '손님이 "주차 되나요?"처럼 말로 물으면 목소리로 답하는 안내원입니다. 진료 시간·가격·위치처럼 자주 묻는 안내에 강하고, 24시간 작동합니다. 모든 대화를 이해하는 챗봇은 아니고, 정해 둔 안내 범위에서 정확하게 답하는 방식입니다.' },
    { k: ['앱', 'pwa', '설치', '스토어', '어플'], clip: 'pwa',
      a: '앱스토어 심사 없이 홈 화면에 설치되는 1초 앱, PWA로 만듭니다. 안드로이드는 설치 안내가 뜨고, 아이폰은 홈 화면에 추가하는 방법을 화면에 안내합니다.' },
    { k: ['시안', '무료', '샘플', '미리'], clip: 'contact',
      a: '상담 다음 날, 1페이지 시안을 먼저 보여 드립니다. 마음에 드실 때 시작하시면 되고, 시안 비용은 없습니다. 자료는 업종과 가게 이름 정도만 있으면 됩니다.' },
    { k: ['포트폴리오', '작업', '사례', '보여', '쇼룸', '샘플 보'],
      a: '바로 위 쇼룸에서 여섯 개 사이트를 눌러 보실 수 있습니다. 병원·전문직·뷰티 매장·AI 서비스로 나눠 두었고, 모두 실제로 열리는 사이트입니다.' },
    { k: ['문의', '연락', '카톡', '카카오', '전화', '상담'], clip: 'contact',
      a: MODE === 'soomgo'
        ? '이 페이지는 숨고 제출용이라 연락처를 두지 않았습니다. 숨고 메시지로 남겨 주시면 확인해서 답 드리겠습니다.'
        : '카카오톡 채널 ' + KAKAO_ID + '로 문의 주시면 확인하는 순서대로 답 드립니다. 아래 문의 칸에서 문구를 만들어 복사해 보내셔도 됩니다.' },
    { k: ['병원', '한의원', '의원', '클리닉'],
      a: '병원은 신뢰가 먼저입니다. 진료 철학과 의료진, 진료 시간, 예약까지를 한 장에 담고, 흰색과 깊은 초록처럼 차분한 색을 씁니다. 쇼룸 첫 번째 시안이 그 예입니다.' },
    { k: ['체크', '체크리스트', '확인해야'], clip: 'check',
      a: '맡기기 전에 세 가지만 보시면 됩니다. 첫 화면이 3초 안에 설명되는지, 손님이 전화로 묻는 다섯 가지에 화면 안에서 답이 되는지, 전화를 못 받을 때도 문의가 남는지. 하나라도 아니면 무료 시안부터 받아 보세요.' },
    { k: ['유지', '관리', '수정'],
      a: '월 관리 3만 원부터입니다. 호스팅과 도메인 세팅, 월 1회 수정, 백업을 포함합니다. 납품 후 일주일 안의 오류는 무상으로 고쳐 드립니다.' },
    { k: ['호스팅', '도메인', '주소'],
      a: '호스팅은 무료 플랜을 먼저 쓰고, 도메인은 원하실 때 연결합니다. 도메인 비용은 연 2만 원 안팎이며, 주소가 바뀌지 않게 관리해 드립니다.' },
    { k: ['결', '브랜드', '이름', '누구', '회사'], clip: 'intro',
      a: '결(GYEOL)은 브랜드마다 다른 결을 읽고 화면에 옮기는 웹 스튜디오입니다. 같은 틀을 돌려 쓰지 않고, 업종의 문법부터 다시 설계합니다.' }
  ];

  var NOANSWER = MODE === 'soomgo'
    ? '그 부분은 제가 정확히 안내드리기 어렵습니다. 견적·기간·AI 안내원·무료 시안 중 하나로 물어보시거나, 숨고 메시지로 남겨 주세요.'
    : '그 부분은 제가 정확히 안내드리기 어렵습니다. 견적·기간·AI 안내원·무료 시안 중 하나로 물어보시거나, 카카오톡 ' + KAKAO_ID + '로 남겨 주세요.';

  function matchKB(qRaw) {
    var q = (qRaw || '').toLowerCase();
    for (var n = 0; n < KB.length; n++) {
      for (var m = 0; m < KB[n].k.length; m++) {
        if (q.indexOf(KB[n].k[m]) !== -1) return KB[n];
      }
    }
    return null;
  }

  /* ---------- 음성 재생 엔진 ---------- */
  var players = {};
  var cur = null;
  var curKey = null;
  var wantsPlay = false;

  function unlock() {
    /* 첫 제스처에서는 첫 인사만 준비합니다(모바일 데이터 절약). */
    player('intro');
  }

  var preloaded = false;
  function preloadRest() {
    if (preloaded) return;
    preloaded = true;
    ['price', 'ai_staff', 'pwa', 'check', 'contact'].forEach(function (k) { player(k); });
  }

  function player(key) {
    if (players[key]) return players[key];
    var info = CLIPS[key];
    if (!info) return null;
    var a = new Audio();
    a.preload = 'auto';
    a.src = info.src;
    players[key] = a;
    a.addEventListener('playing', function () {
      if (cur !== a) return;
      setBarState('playing');
      speaking(true);
    });
    a.addEventListener('pause', function () {
      if (cur !== a) return;
      if (!a.ended) { setBarState('paused'); speaking(false); }
    });
    a.addEventListener('ended', function () {
      if (cur !== a) return;
      setBarState('ended');
      speaking(false);
    });
    a.addEventListener('timeupdate', function () {
      if (cur !== a || !barProg) return;
      var d = a.duration || 0;
      barProg.style.width = d ? Math.min(100, (a.currentTime / d) * 100) + '%' : '0%';
    });
    a.addEventListener('error', function () {
      if (cur !== a) return;
      /* 음성 파일을 못 읽으면 브라우저 음성으로라도 읽어 줍니다. */
      setBarState('ended');
      speaking(false);
      if (wantsPlay) speak(CLIP_TEXT[key] || '');
    });
    return a;
  }

  function setBarState(state) {
    if (!bar) return;
    bar.hidden = false;
    bar.classList.toggle('playing', state === 'playing');
    if (!barToggle) return;
    barToggle.textContent = state === 'playing' ? '일시정지' : '재생';
    barToggle.setAttribute('aria-label', state === 'playing' ? '일시정지' : '재생');
    if (state === 'loading') {
      bar.classList.remove('playing');
      barToggle.textContent = '불러오는 중';
      barToggle.setAttribute('aria-label', '불러오는 중');
    }
  }

  function speaking(on) {
    if (panel) panel.classList.toggle('speaking', !!on);
    if (launch) launch.classList.toggle('speaking', !!on);
    if (heroVoice) heroVoice.classList.toggle('on', !!on);
  }

  function stopVoice() {
    wantsPlay = false;
    if (cur) { try { cur.pause(); } catch (e) {} }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    speaking(false);
  }

  function playClip(key) {
    var a = player(key);
    if (!a) return false;
    if (!soundOn) setSound(true);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (cur && cur !== a) { try { cur.pause(); } catch (e) {} }
    cur = a;
    curKey = key;
    wantsPlay = true;
    if (barLabel) barLabel.textContent = CLIPS[key].label;
    if (barProg) barProg.style.width = '0%';
    if (a.readyState < 3) setBarState('loading'); else setBarState('playing');
    try {
      var p = a.play();
      if (p && p.catch) p.catch(function () {
        if (!wantsPlay) return;
        setBarState('ended');
        speak(CLIP_TEXT[key] || '');
      });
    } catch (e) {
      setBarState('ended');
      speak(CLIP_TEXT[key] || '');
    }
    return true;
  }

  function toggleClip() {
    if (!cur || !curKey) { playClip('intro'); return; }
    if (cur.paused) {
      wantsPlay = true;
      var p = cur.play();
      if (p && p.catch) p.catch(function () {});
    } else {
      stopVoice();
      setBarState('paused');
    }
  }

  if (barToggle) barToggle.addEventListener('click', toggleClip);
  if (barRestart) barRestart.addEventListener('click', function () {
    if (!curKey) return;
    if (!cur) { playClip(curKey); return; }
    try { cur.currentTime = 0; } catch (e) {}
    wantsPlay = true;
    var p = cur.play();
    if (p && p.catch) p.catch(function () { playClip(curKey); });
  });

  /* ---------- 대체 음성(브라우저 합성) — 준비되지 않은 질문에만 ---------- */
  var voices = [];
  function loadVoices() { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; }
  if (window.speechSynthesis) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speak(text) {
    if (!soundOn || !text || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text.replace(/[()"]/g, ' ').replace(/·/g, ' ').replace(/~/g, '에서 '));
      u.lang = 'ko-KR';
      u.rate = 0.98;
      u.pitch = 1.04;
      var ko = voices.filter(function (v) { return /ko/i.test(v.lang); });
      if (ko.length) {
        var female = ko.filter(function (v) { return /female|여성|sunhi|yuna|jimin|seoyeon/i.test(v.name); });
        u.voice = (female.length ? female : ko)[0];
      }
      u.onstart = function () { speaking(true); };
      u.onend = function () {
        speaking(false);
        if (bar && curKey) setBarState('ended');
      };
      u.onerror = function () { speaking(false); };
      window.speechSynthesis.speak(u);
      if (bar && curKey && barLabel) setBarState('playing');
    } catch (e) { /* voice unavailable */ }
  }

  /* ---------- 말풍선 ---------- */
  var REPLAY_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4.5V9h4.5"/></svg>';

  function bubble(text, who, clipKey) {
    var wrap = document.createElement('div');
    wrap.className = 'msg ' + who;
    var b = document.createElement('div');
    b.className = 'bub';
    b.textContent = text;
    wrap.appendChild(b);
    if (who === 'bot' && clipKey) {
      var s = document.createElement('button');
      s.type = 'button';
      s.className = 'say';
      s.innerHTML = REPLAY_SVG + '<span>다시 듣기</span>';
      s.addEventListener('click', function () { playClip(clipKey); });
      wrap.appendChild(s);
    }
    body.appendChild(wrap);
    body.scrollTop = body.scrollHeight;
  }

  function ask(text, clipKey) {
    if (!text) return;
    bubble(text, 'me');
    var hit = matchKB(text);
    var key = clipKey || (hit && hit.clip) || null;
    /* 음성은 클릭 제스처 안에서 바로 시작해야 모바일에서도 재생됩니다. */
    if (key) playClip(key);
    var a = hit ? hit.a : NOANSWER;
    setTimeout(function () {
      bubble(a, 'bot', key);
      if (!key) speak(a);
    }, 380);
  }

  function openPanel(playIntro) {
    panel.classList.add('open');
    launch.setAttribute('aria-expanded', 'true');
    if (!started) {
      started = true;
      bubble(INTRO_TEXT, 'bot', 'intro');
      if (playIntro !== false) playClip('intro');
    } else if (playIntro) {
      playClip('intro');
    }
    setTimeout(preloadRest, 900);
    setTimeout(function () { if (input) input.focus(); }, 320);
  }

  function closePanel() {
    panel.classList.remove('open');
    launch.setAttribute('aria-expanded', 'false');
    stopVoice();
  }

  function setSound(on) {
    soundOn = on;
    if (soundBtn) {
      soundBtn.textContent = on ? '소리 켜짐' : '소리 꺼짐';
      soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (!on) stopVoice();
  }

  if (launch && panel) {
    /* 첫 터치에서 오디오를 미리 열어 둡니다(모바일 자동재생 정책). */
    var primeOnce = function () {
      unlock();
      document.removeEventListener('touchstart', primeOnce);
      document.removeEventListener('click', primeOnce);
    };
    document.addEventListener('touchstart', primeOnce, { passive: true });
    document.addEventListener('click', primeOnce);

    launch.addEventListener('click', function () {
      if (panel.classList.contains('open')) closePanel();
      else openPanel(true);
    });

    if (heroVoice) {
      heroVoice.addEventListener('click', function () {
        unlock();
        openPanel(true);
      });
    }

    var x = document.getElementById('aiClose');
    if (x) x.addEventListener('click', closePanel);
    document.addEventListener('click', function (e) {
      if (!panel.classList.contains('open')) return;
      if (panel.contains(e.target) || launch.contains(e.target)) return;
      if (heroVoice && heroVoice.contains(e.target)) return;
      closePanel();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
    });
    if (chips) {
      chips.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          ask(b.textContent, b.getAttribute('data-clip'));
        });
      });
    }
    var submit = function () {
      var v = (input.value || '').trim();
      if (!v) return;
      input.value = '';
      ask(v, null);
    };
    if (sendBtn) sendBtn.addEventListener('click', submit);
    if (input) input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });

    if (soundBtn) {
      soundBtn.addEventListener('click', function () { setSound(!soundOn); });
    }

    /* 음성 입력 */
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (micBtn && Rec) {
      var rec = new Rec();
      rec.lang = 'ko-KR';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      var listening = false;
      micBtn.addEventListener('click', function () {
        if (listening) { try { rec.stop(); } catch (e) {} return; }
        stopVoice();
        try {
          rec.start();
          listening = true;
          micBtn.classList.add('on');
          micBtn.setAttribute('aria-label', '음성 입력 중지');
        } catch (e) { /* already started */ }
      });
      rec.onresult = function (ev) {
        var t = ev.results[0][0].transcript;
        if (input) input.value = '';
        ask(t, null);
      };
      rec.onend = function () { listening = false; micBtn.classList.remove('on'); micBtn.setAttribute('aria-label', '말로 질문하기'); };
      rec.onerror = function () { listening = false; micBtn.classList.remove('on'); };
    } else if (micBtn) {
      micBtn.addEventListener('click', function () {
        bubble('이 브라우저에서는 음성 입력이 지원되지 않습니다. 아래 칸에 글로 적어 주세요.', 'bot');
      });
    }

    /* 무음/저전력 모드에서도 첫 화면에서 한 번 준비 */
    window.addEventListener('load', function () {
      setTimeout(function () { if (!cur) player('intro'); }, 1200);
    });
  }
})();
