/* 결 GYEOL — site behaviour */
(function () {
  'use strict';
  var MODE = document.body.getAttribute('data-mode') || 'web';
  var KAKAO = 'https://qr.kakao.com/talk/i5Owia7P_L48dp7IxoxgLOu_SuE-';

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
      var done = function () { idBtn.textContent = 'yang3919 복사됨'; setTimeout(function () { idBtn.textContent = '카톡 ID yang3919 복사'; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('yang3919').then(done, function () { fallback('yang3919', done); });
      } else fallback('yang3919', done);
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

  /* ---------- AI consultant ---------- */
  var panel = document.getElementById('aiPanel');
  var launch = document.getElementById('aiLaunch');
  var body = document.getElementById('aiBody');
  var input = document.getElementById('aiInput');
  var sendBtn = document.getElementById('aiSend');
  var micBtn = document.getElementById('aiMic');
  var soundBtn = document.getElementById('aiSound');
  var chips = document.getElementById('aiChips');
  var soundOn = true;
  var started = false;

  var KB = [
    { k: ['견적', '가격', '비용', '얼마', '금액', 'price', 'cost'],
      a: 'STANDARD 15만 원부터, DELUXE 25만 원부터, PREMIUM 40만 원부터입니다. 월 관리는 3만 원부터이고, 실제 금액은 페이지 수와 기능을 보고 무료 시안 단계에서 확정해 드립니다.' },
    { k: ['기간', '얼마나', '며칠', '언제', '납품', '빨리', 'speed'],
      a: '자료가 준비되면 3~4일입니다. 사진과 문구가 없으시면 저희가 정리하는 시간이 하루쯤 더 필요합니다. 급하시면 원페이지 초안을 이틀 안에 드리는 일정도 가능합니다.' },
    { k: ['ai', '점원', '안내원', '음성', '목소리', '말로', '챗봇'],
      a: '손님이 "주차 되나요?"처럼 말로 물으면 목소리로 답하는 안내원입니다. 진료 시간·가격·위치처럼 자주 묻는 안내에 강하고, 24시간 작동합니다. 모든 대화를 이해하는 챗봇은 아니고, 정해 둔 안내 범위에서 정확하게 답하는 방식입니다.' },
    { k: ['앱', 'pwa', '설치', '스토어', '어플'],
      a: '앱스토어 심사 없이 홈 화면에 설치되는 1초 앱, PWA로 만듭니다. 안드로이드는 설치 안내가 뜨고, 아이폰은 홈 화면에 추가하는 방법을 화면에 안내합니다.' },
    { k: ['시안', '무료', '샘플', '미리'],
      a: '상담 다음 날, 1페이지 시안을 먼저 보여 드립니다. 마음에 드실 때 시작하시면 되고, 시안 비용은 없습니다. 자료는 업종과 가게 이름 정도만 있으면 됩니다.' },
    { k: ['포트폴리오', '작업', '사례', '보여', '쇼룸', '샘플 보'],
      a: '바로 위 쇼룸에서 여섯 개 사이트를 눌러 보실 수 있습니다. 병원·전문직·뷰티 매장·AI 서비스로 나눠 두었고, 모두 실제로 열리는 사이트입니다.' },
    { k: ['문의', '연락', '카톡', '카카오', '전화', '상담'],
      a: MODE === 'soomgo'
        ? '이 페이지는 숨고 제출용이라 연락처를 두지 않았습니다. 숨고 메시지로 남겨 주시면 확인해서 답 드리겠습니다.'
        : '카카오톡 채널 yang3919로 문의 주시면 확인하는 순서대로 답 드립니다. 아래 문의 칸에서 문구를 만들어 복사해 보내셔도 됩니다.' },
    { k: ['병원', '한의원', '의원', '클리닉'],
      a: '병원은 신뢰가 먼저입니다. 진료 철학과 의료진, 진료 시간, 예약까지를 한 장에 담고, 흰색과 깊은 초록처럼 차분한 색을 씁니다. 쇼룸 첫 번째 시안이 그 예입니다.' },
    { k: ['체크', '체크리스트', '확인해야'],
      a: '맡기기 전에 세 가지만 보시면 됩니다. 첫 화면이 3초 안에 설명되는지, 손님이 전화로 묻는 다섯 가지에 화면 안에서 답이 되는지, 전화를 못 받을 때도 문의가 남는지. 하나라도 아니면 무료 시안부터 받아 보세요.' },
    { k: ['유지', '관리', '수정'],
      a: '월 관리 3만 원부터입니다. 호스팅과 도메인 세팅, 월 1회 수정, 백업을 포함합니다. 납품 후 일주일 안의 오류는 무상으로 고쳐 드립니다.' },
    { k: ['호스팅', '도메인', '주소'],
      a: '호스팅은 무료 플랜을 먼저 쓰고, 도메인은 원하실 때 연결합니다. 도메인 비용은 연 2만 원 안팎이며, 주소가 바뀌지 않게 관리해 드립니다.' },
    { k: ['결', '브랜드', '이름', '누구', '회사'],
      a: '결(GYEOL)은 브랜드마다 다른 결을 읽고 화면에 옮기는 웹 스튜디오입니다. 같은 틀을 돌려 쓰지 않고, 업종의 문법부터 다시 설계합니다.' }
  ];

  function answer(qRaw) {
    var q = (qRaw || '').toLowerCase();
    for (var n = 0; n < KB.length; n++) {
      for (var m = 0; m < KB[n].k.length; m++) {
        if (q.indexOf(KB[n].k[m]) !== -1) return KB[n].a;
      }
    }
    return MODE === 'soomgo'
      ? '그 부분은 제가 정확히 안내드리기 어렵습니다. 견적·기간·AI 안내원·무료 시안 중 하나로 물어보시거나, 숨고 메시지로 남겨 주세요.'
      : '그 부분은 제가 정확히 안내드리기 어렵습니다. 견적·기간·AI 안내원·무료 시안 중 하나로 물어보시거나, 카카오톡 yang3919로 남겨 주세요.';
  }

  function bubble(text, who) {
    var wrap = document.createElement('div');
    wrap.className = 'msg ' + who;
    var b = document.createElement('div');
    b.className = 'bub';
    b.textContent = text;
    wrap.appendChild(b);
    body.appendChild(wrap);
    body.scrollTop = body.scrollHeight;
  }

  var voices = [];
  function loadVoices() { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; }
  if (window.speechSynthesis) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speak(text) {
    if (!soundOn || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text.replace(/[()]/g, ' ').replace(/·/g, ' '));
      u.lang = 'ko-KR';
      u.rate = 1.02;
      u.pitch = 1;
      var ko = voices.filter(function (v) { return /ko/i.test(v.lang); });
      if (ko.length) u.voice = ko[0];
      window.speechSynthesis.speak(u);
    } catch (e) { /* voice unavailable */ }
  }

  function ask(text, speakIt) {
    if (!text) return;
    bubble(text, 'me');
    var a = answer(text);
    setTimeout(function () {
      bubble(a, 'bot');
      if (speakIt !== false) speak(a);
    }, 420);
  }

  function openPanel() {
    panel.classList.add('open');
    launch.setAttribute('aria-expanded', 'true');
    if (!started) {
      started = true;
      setTimeout(function () {
        var hi = MODE === 'soomgo'
          ? '안녕하세요, 결의 AI 컨설턴트입니다. 견적·제작 기간·AI 안내원 기능을 짧게 안내해 드립니다. 무엇이 궁금하신가요?'
          : '안녕하세요, 결의 AI 컨설턴트입니다. 견적·제작 기간·AI 안내원 기능을 짧게 안내해 드립니다. 궁금한 것을 눌러 주세요.';
        bubble(hi, 'bot');
        speak(hi);
      }, 260);
    }
    setTimeout(function () { if (input) input.focus(); }, 320);
  }
  function closePanel() {
    panel.classList.remove('open');
    launch.setAttribute('aria-expanded', 'false');
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  if (launch && panel) {
    launch.addEventListener('click', function () {
      panel.classList.contains('open') ? closePanel() : openPanel();
    });
    var x = document.getElementById('aiClose');
    if (x) x.addEventListener('click', closePanel);
    document.addEventListener('click', function (e) {
      if (!panel.classList.contains('open')) return;
      if (panel.contains(e.target) || launch.contains(e.target)) return;
      closePanel();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('open')) closePanel();
    });
    if (chips) {
      chips.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () { ask(b.textContent, true); });
      });
    }
    var submit = function () {
      var v = (input.value || '').trim();
      if (!v) return;
      input.value = '';
      ask(v, true);
    };
    if (sendBtn) sendBtn.addEventListener('click', submit);
    if (input) input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });

    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        soundOn = !soundOn;
        soundBtn.textContent = soundOn ? '소리 켜짐' : '소리 꺼짐';
        soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
        if (!soundOn && window.speechSynthesis) window.speechSynthesis.cancel();
      });
    }

    /* speech recognition */
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (micBtn && Rec) {
      var rec = new Rec();
      rec.lang = 'ko-KR';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      var listening = false;
      micBtn.addEventListener('click', function () {
        if (listening) { try { rec.stop(); } catch (e) {} return; }
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        try {
          rec.start();
          listening = true;
          micBtn.classList.add('on');
          micBtn.setAttribute('aria-label', '음성 입력 중지');
        } catch (e) { /* already started */ }
      });
      rec.onresult = function (ev) {
        var t = ev.results[0][0].transcript;
        if (input) input.value = t;
        ask(t, true);
        if (input) input.value = '';
      };
      rec.onend = function () { listening = false; micBtn.classList.remove('on'); micBtn.setAttribute('aria-label', '말로 질문하기'); };
      rec.onerror = function () { listening = false; micBtn.classList.remove('on'); };
    } else if (micBtn) {
      micBtn.addEventListener('click', function () {
        bubble('이 브라우저에서는 음성 입력이 지원되지 않습니다. 아래 칸에 글로 적어 주세요.', 'bot');
      });
    }
  }
})();
