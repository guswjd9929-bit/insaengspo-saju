/*!
 * app.js — Insaengspo global web app (PWA)
 * Local-only chart calculation, bilingual rendering (EN default / KO toggle),
 * license-key unlock modal, 9:16 share card, pay-once product cards.
 */
(function () {
  'use strict';

  var CFG = window.INSAENGSPO_CONFIG || {};
  var C = window.INSAENGSPO_CONTENT;
  var E = window.SajuEngine;
  var ShareCard = window.ShareCard;
  var COMPAT = window.CompatEngine;

  // Korean direct-sales track (KO mode only) — 카톡 1:1 직판
  var KO_DIRECT = C.koDirect || {};
  var KO_KAKAO_URL = KO_DIRECT.kakaoUrl || 'https://open.kakao.com/o/sIsos82i';
  var KO_APPLY_URL = KO_DIRECT.applyUrl || 'https://guswjd9929-bit.github.io/-/';
  var KO_GOODS_URL = KO_DIRECT.goodsUrl || 'https://marpple.shop/kr/insaengspo';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
    // v1.8.1 — remove ONE key only (never wipe the whole storage)
    remove: function (k) { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } }
  };

  // Initial language: an explicit tap on the EN · 한 toggle wins;
  // otherwise a Korean browser starts in Korean, everyone else in English.
  function detectInitialLang() {
    var saved = LS.get('insaengspo_lang', '');
    if (saved === 'ko' || saved === 'en') return saved;
    var nav = navigator.language || (navigator.languages && navigator.languages[0]) || '';
    return String(nav).toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en';
  }

  var LAST_INPUT_KEY = 'insaengspo_last_input';
  var COMPAT_PARTNER_KEY = 'insaengspo_compat_partner';
  var COMPAT_UNLOCKED_KEY = 'insaengspo_compat_unlocked';

  var state = {
    lang: detectInitialLang(),
    showHanja: LS.get('insaengspo_hanja', '0') === '1',
    unlocked: LS.get('insaengspo_unlocked', '0') === '1',
    unlockWelcome: false,
    chart: null,
    input: null,
    koPick: 'full', // selected product in the KO direct-sales shop
    compat: null,          // computed CompatEngine result (language-neutral)
    compatPartner: null,   // partner birth input (with derived city fields)
    compatUnlocked: LS.get(COMPAT_UNLOCKED_KEY, '0') === '1',
    compatWelcome: false,
    keyTarget: '2027'      // '2027' | 'compat' — which lock the key modal is for
  };

  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var BRANCH2027_KEY = { 0: 'zi', 1: 'chou', 3: 'mao', 6: 'wu', 10: 'xu', 11: 'hai' };

  // ─────────────────────────────────────────────────────────────
  //  Custom Saju Art 3-Pack gallery data
  //  (neutral file names only — no birth year, date or name anywhere)
  // ─────────────────────────────────────────────────────────────
  var ART_SETS = ['editorial', 'mystic'];
  var ART_CARDS = ['portrait', 'balance', 'talisman'];
  var ART_NUMS = ['①', '②', '③'];
  var ART_STYLES = [
    { id: 'watercolor', nameKey: 'artStyleWatercolor', descKey: 'artStyleWatercolorDesc' },
    { id: 'mystic', nameKey: 'artStyleMystic', descKey: 'artStyleMysticDesc' },
    { id: 'gold', nameKey: 'artStyleGold', descKey: 'artStyleGoldDesc' }
  ];
  var ART_FORMATS = [
    { id: 'wallpaper', ratio: '9:16', nameKey: 'artFormatWallpaper' },
    { id: 'avatar', ratio: '1:1', nameKey: 'artFormatAvatar' },
    { id: 'poster', ratio: '4:5', nameKey: 'artFormatPoster' }
  ];
  var artState = { set: 0, style: 'watercolor', format: 'wallpaper', lightboxCard: 0 };
  (function initArtState() {
    var s = LS.get('insaengspo_art_style', '');
    for (var i = 0; i < ART_STYLES.length; i++) if (ART_STYLES[i].id === s) artState.style = s;
    var f = LS.get('insaengspo_art_format', '');
    for (var j = 0; j < ART_FORMATS.length; j++) if (ART_FORMATS[j].id === f) artState.format = f;
  })();

  // ─────────────────────────────────────────────────────────────
  //  Small helpers
  // ─────────────────────────────────────────────────────────────
  function t(key) {
    var ui = C.ui[state.lang];
    if (ui && ui[key] !== undefined) return ui[key];
    return C.ui.en[key] !== undefined ? C.ui.en[key] : key;
  }
  function L(obj) {
    if (obj === null || obj === undefined) return '';
    if (typeof obj === 'string') return obj;
    return obj[state.lang] !== undefined ? obj[state.lang] : (obj.en || obj.ko || '');
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }
  function locale() { return state.lang === 'ko' ? 'ko-KR' : 'en-US'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function elemColor(key) { return C.elements[key].color; }
  function cityById(id) {
    for (var i = 0; i < E.CITIES.length; i++) if (E.CITIES[i].id === id) return E.CITIES[i];
    return E.CITIES[0];
  }
  function tenGodName(key) {
    var tg = C.tenGods[key];
    if (!tg) return key;
    if (state.lang === 'ko') return state.showHanja ? tg.ko + '(' + tg.hanja + ')' : tg.ko;
    return state.showHanja ? tg.en + ' (' + tg.hanja + ')' : tg.en;
  }

  // ── Gender (v1.8.0) — '' | 'female' | 'male' ──
  function normGender(g) { return (g === 'female' || g === 'male') ? g : ''; }
  function genderLabel(g, lang) {
    var lg = lang || state.lang;
    g = normGender(g);
    if (g === 'female') return lg === 'ko' ? '여성' : 'Female';
    if (g === 'male') return lg === 'ko' ? '남성' : 'Male';
    return lg === 'ko' ? '미선택' : 'Not specified';
  }
  function setChipsGender(host, g) {
    if (!host) return;
    g = normGender(g);
    $$('.gender-chip', host).forEach(function (b) {
      var on = normGender(b.getAttribute('data-gender')) === g;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
  }
  function getChipsGender(host) {
    if (!host) return '';
    var on = $('.gender-chip[aria-checked="true"]', host) || $('.gender-chip.is-active', host);
    return on ? normGender(on.getAttribute('data-gender')) : '';
  }
  function genderChipsHTML(g) {
    g = normGender(g);
    var opts = [['female', 'genderFemale'], ['male', 'genderMale'], ['', 'genderNone']];
    return opts.map(function (o) {
      var on = o[0] === g;
      return '<button type="button" class="gender-chip' + (on ? ' is-active' : '') + '" data-gender="' + o[0] + '" role="radio" aria-checked="' + (on ? 'true' : 'false') + '" tabindex="' + (on ? '0' : '-1') + '">' + esc(t(o[1])) + '</button>';
    }).join('');
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  // ─────────────────────────────────────────────────────────────
  //  Language & static labels
  // ─────────────────────────────────────────────────────────────
  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.title = state.lang === 'ko'
      ? '인생스포 — 한국 사주, 이야기로 읽다'
      : 'Insaengspo — Korean Saju, told like a story';
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', state.lang === 'ko'
        ? '한자 없이 읽는 내 사주 이야기. 사주 네 기둥과 일간, 오행 밸런스, 2027 정미년 맛보기까지 — 무료, 가입 없음, 기기 안에서만.'
        : 'Your Korean birth chart (Saju · Four Pillars), told like a story. Find your Day Master, Five Element balance and a taste of 2027 Red Fire Goat — free, private, in your browser.');
    }
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      el.textContent = t(k);
    });
    $$('[data-i18n-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    var dk = $('#disclaimerKo');
    if (dk) {
      var dkText = t('disclaimerKo');
      dk.textContent = dkText;
      dk.hidden = !dkText;
    }
    $$('#langToggle .lang-opt').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-lang') === state.lang);
    });
    var artTotal = $('#artOrderTotal');
    if (artTotal) artTotal.textContent = state.lang === 'ko' ? '+5,000원' : '+$4.99';
    buildCitySelect();
    buildDateSelects();
    buildCompatDateSelects();
    updateCompatTimeRow();
    buildProducts();
    buildArtGalleries();
    updateDstRow();
    updateShareButton();
    updateKeyModalTexts();
    renderRecent();
    if (state.chart) renderResult();
    else updateCompatMe();
  }

  function setLang(lang) {
    if (lang === state.lang) return;
    state.lang = lang === 'ko' ? 'ko' : 'en';
    LS.set('insaengspo_lang', state.lang);
    applyLanguage();
  }

  // ─────────────────────────────────────────────────────────────
  //  Form
  // ─────────────────────────────────────────────────────────────
  function buildCitySelect() {
    var sel = $('#birthPlace');
    if (!sel) return;
    var current = sel.value || 'seoul';
    sel.innerHTML = E.CITIES.map(function (c) {
      return '<option value="' + c.id + '">' + esc(L(c.name)) + '</option>';
    }).join('');
    sel.value = cityById(current).id;
  }

  // ─────────────────────────────────────────────────────────────
  //  Birthday picker — Year · Month · Day selects (mobile friendly)
  // ─────────────────────────────────────────────────────────────
  var MIN_BIRTH_YEAR = 1920;
  var MAX_BIRTH_YEAR = 2035;

  // Days in a month. When the year is not picked yet, use a leap year so
  // February still offers the 29th; the day list is clamped once a year is set.
  function daysInMonth(y, m) {
    if (!m) return 31;
    var yy = y || 2024;
    return new Date(yy, m, 0).getDate();
  }

  function currentDateValues() {
    var ySel = $('#birthYear'), mSel = $('#birthMonth'), dSel = $('#birthDay');
    return {
      y: ySel ? ySel.value : '',
      m: mSel ? mSel.value : '',
      d: dSel ? dSel.value : ''
    };
  }

  function buildDateSelects(keep) {
    var ySel = $('#birthYear'), mSel = $('#birthMonth'), dSel = $('#birthDay');
    if (!ySel || !mSel || !dSel) return;
    var cur = keep || currentDateValues();

    // Year: newest first (current year → 1920) so a 1940s–1970s birthday is
    // only a short scroll away instead of dozens of calendar taps.
    var top = new Date().getFullYear();
    if (cur.y) top = Math.max(top, Number(cur.y));
    top = Math.min(top, MAX_BIRTH_YEAR);
    var yHtml = '<option value="">' + esc(t('yearLabel')) + '</option>';
    for (var y = top; y >= MIN_BIRTH_YEAR; y--) {
      yHtml += '<option value="' + y + '">' + (state.lang === 'ko' ? y + '년' : String(y)) + '</option>';
    }
    ySel.innerHTML = yHtml;
    ySel.value = (cur.y && Number(cur.y) >= MIN_BIRTH_YEAR && Number(cur.y) <= top) ? String(Number(cur.y)) : '';

    // Month
    var mHtml = '<option value="">' + esc(t('monthLabel')) + '</option>';
    for (var m = 1; m <= 12; m++) {
      var ml = state.lang === 'ko' ? m + '월' : MONTHS_EN[m - 1] + ' (' + m + ')';
      mHtml += '<option value="' + pad2(m) + '">' + ml + '</option>';
    }
    mSel.innerHTML = mHtml;
    mSel.value = (cur.m && Number(cur.m) >= 1 && Number(cur.m) <= 12) ? pad2(Number(cur.m)) : '';

    ySel.setAttribute('aria-label', t('labelDate') + ' ' + t('yearLabel'));
    mSel.setAttribute('aria-label', t('labelDate') + ' ' + t('monthLabel'));
    dSel.setAttribute('aria-label', t('labelDate') + ' ' + t('dayLabel'));

    refreshDaySelect(cur.d);
  }

  function refreshDaySelect(desiredDay) {
    var ySel = $('#birthYear'), mSel = $('#birthMonth'), dSel = $('#birthDay');
    if (!dSel) return;
    var y = Number((ySel && ySel.value) || 0);
    var m = Number((mSel && mSel.value) || 0);
    var maxD = daysInMonth(y, m);
    var want = desiredDay !== undefined && desiredDay !== null ? Number(desiredDay || 0) : Number(dSel.value || 0);
    // Safe clamp: 31 → 30/29/28 when the month or year changes
    if (want > maxD) want = maxD;
    var dHtml = '<option value="">' + esc(t('dayLabel')) + '</option>';
    for (var d = 1; d <= maxD; d++) {
      dHtml += '<option value="' + pad2(d) + '">' + (state.lang === 'ko' ? d + '일' : String(d)) + '</option>';
    }
    dSel.innerHTML = dHtml;
    dSel.value = want ? pad2(want) : '';
    refreshDateSelectStyle();
    syncBirthDate();
  }

  function refreshDateSelectStyle() {
    ['#birthYear', '#birthMonth', '#birthDay'].forEach(function (sel) {
      var el = $(sel);
      if (el) el.classList.toggle('is-placeholder', !el.value);
    });
  }

  function syncBirthDate() {
    var hidden = $('#birthDate');
    if (!hidden) return;
    var y = $('#birthYear'), m = $('#birthMonth'), d = $('#birthDay');
    hidden.value = (y && y.value && m && m.value && d && d.value)
      ? y.value + '-' + m.value + '-' + d.value : '';
  }

  function updateDstRow() {
    var city = cityById($('#birthPlace').value || 'seoul');
    var row = $('#dstRow');
    if (!city.dst) {
      row.classList.add('hidden');
      $('#dstCheck').checked = false;
    } else {
      row.classList.remove('hidden');
    }
    // Time-unknown disables the time input visually; the solar-time row is
    // hidden with it because there is no hour pillar to adjust.
    var unknown = $('#timeUnknown').checked;
    $('#birthTime').disabled = unknown;
    $('#timeField').style.opacity = unknown ? '0.45' : '1';
    var tstRow = $('#tstRow');
    if (tstRow) tstRow.classList.toggle('hidden', unknown);
  }

  function readForm() {
    var ySel = $('#birthYear'), mSel = $('#birthMonth'), dSel = $('#birthDay');
    var y = Number((ySel && ySel.value) || 0);
    var m = Number((mSel && mSel.value) || 0);
    var d = Number((dSel && dSel.value) || 0);
    var unknown = $('#timeUnknown').checked;
    var timeVal = $('#birthTime').value;
    if (!y || !m || !d) return { error: t('errDate') };
    if (y < MIN_BIRTH_YEAR || y > MAX_BIRTH_YEAR) return { error: t('errRange') };
    if (d > daysInMonth(y, m)) return { error: t('errDate') };
    var h = 12, min = 0;
    if (!unknown) {
      if (!timeVal) return { error: t('errTime') };
      var tp = timeVal.split(':').map(Number);
      h = tp[0]; min = tp[1];
      if (isNaN(h) || isNaN(min)) return { error: t('errTime') };
    }
    var city = cityById($('#birthPlace').value || 'seoul');
    var useTST = $('#tstCheck').checked && city.lon !== null && city.lon !== undefined;
    var dst = $('#dstCheck').checked && city.dst;
    return {
      input: {
        y: y, m: m, d: d, h: h, min: min, unknownTime: unknown,
        cityId: city.id, utcOffsetMin: city.utc, longitude: city.lon,
        useTST: useTST, dst: dst,
        gender: getChipsGender($('#genderChips'))
      }
    };
  }

  function fillFormFromInput(inp) {
    if ($('#birthYear') && $('#birthMonth') && $('#birthDay')) {
      buildDateSelects({ y: String(inp.y), m: pad2(inp.m), d: pad2(inp.d) });
    } else {
      $('#birthDate').value = inp.y + '-' + pad2(inp.m) + '-' + pad2(inp.d);
    }
    $('#birthPlace').value = cityById(inp.cityId).id;
    updateDstRow();
    $('#timeUnknown').checked = !!inp.unknownTime;
    if (!inp.unknownTime) $('#birthTime').value = pad2(inp.h) + ':' + pad2(inp.min);
    $('#tstCheck').checked = !!inp.useTST;
    $('#dstCheck').checked = !!inp.dst;
    setChipsGender($('#genderChips'), inp.gender);
    updateDstRow();
  }

  function onSubmit(e) {
    e.preventDefault();
    var res = readForm();
    var errEl = $('#formError');
    if (res.error) { errEl.textContent = res.error; return; }
    errEl.textContent = '';
    state.input = res.input;
    state.chart = E.calc(state.input);
    saveLastInput(state.input);
    saveHash();
    showResult();
  }

  function showResult() {
    $('#viewHome').classList.add('hidden');
    $('#viewResult').classList.remove('hidden');
    renderResult();
    window.scrollTo(0, 0);
  }

  function showHome() {
    $('#viewResult').classList.add('hidden');
    $('#viewHome').classList.remove('hidden');
    // v1.8.1 — drop #/r/... so a reload stays on the clean home
    clearHash();
    renderRecent();
    window.scrollTo(0, 0);
  }

  // v1.8.0 — jump back to the prefilled form to enter someone else’s chart
  function goToAnotherChart() {
    showHome();
    if (state.input) setChipsGender($('#genderChips'), state.input.gender);
    var form = $('#birthForm');
    if (form) {
      form.classList.remove('is-flash');
      void form.offsetWidth;
      form.classList.add('is-flash');
    }
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  // Clear only the visible form fields (date · time · gender), never localStorage
  function clearBirthForm() {
    buildDateSelects({ y: '', m: '', d: '' });
    $('#birthTime').value = '';
    $('#timeUnknown').checked = false;
    setChipsGender($('#genderChips'), '');
    var errEl = $('#formError');
    if (errEl) errEl.textContent = '';
    syncBirthDate();
    updateDstRow();
    // v1.8.1 — resetting the form also detaches the old reading from the URL
    clearHash();
    try { $('#birthYear').focus(); } catch (e) { /* ignore */ }
  }

  // Own gender changed inside the compatibility card — recalculate the chart
  function setOwnGender(g) {
    if (!state.input) return;
    g = normGender(g);
    state.input.gender = g;
    state.chart = E.calc(state.input);
    setChipsGender($('#genderChips'), g);
    saveLastInput(state.input);
    saveHash();
    renderResult();
  }

  // ─────────────────────────────────────────────────────────────
  //  URL hash (birth data stays in the URL fragment — never sent to a server)
  // ─────────────────────────────────────────────────────────────
  function b64urlEncode(str) {
    var b64 = btoa(unescape(encodeURIComponent(str)));
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(str) {
    var b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    return decodeURIComponent(escape(atob(b64)));
  }
  function saveHash() {
    if (!state.input) return;
    var i = state.input;
    var payload = {
      d: i.y + '-' + pad2(i.m) + '-' + pad2(i.d),
      t: i.unknownTime ? '' : pad2(i.h) + pad2(i.min),
      c: i.cityId, s: i.useTST ? 1 : 0, x: i.dst ? 1 : 0,
      g: i.gender === 'female' ? 'f' : (i.gender === 'male' ? 'm' : '')
    };
    try { history.replaceState(null, '', '#/r/' + b64urlEncode(JSON.stringify(payload))); } catch (e) { /* ignore */ }
  }
  // v1.8.1 — remove the #/r/... reading fragment (query string, if any, is kept)
  function clearHash() {
    try {
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    } catch (e) { /* ignore */ }
  }
  function restoreHash() {
    var h = location.hash || '';
    if (h.indexOf('#/r/') !== 0) return false;
    try {
      var p = JSON.parse(b64urlDecode(h.slice(4)));
      var dp = String(p.d).split('-').map(Number);
      var inverse = {
        y: dp[0], m: dp[1], d: dp[2],
        h: p.t ? Number(p.t.slice(0, 2)) : 12,
        min: p.t ? Number(p.t.slice(2, 4)) : 0,
        unknownTime: !p.t,
        cityId: p.c || 'seoul',
        utcOffsetMin: cityById(p.c || 'seoul').utc,
        longitude: cityById(p.c || 'seoul').lon,
        useTST: !!p.s, dst: !!p.x,
        gender: p.g === 'f' ? 'female' : (p.g === 'm' ? 'male' : '')
      };
      fillFormFromInput(inverse);
      state.input = inverse;
      state.chart = E.calc(inverse);
      saveLastInput(inverse);
      showResult();
      return true;
    } catch (e) { return false; }
  }

  // ─────────────────────────────────────────────────────────────
  //  Last input (localStorage) — returning from checkout keeps the birthday
  //  Stored only on this device; nothing is ever sent anywhere.
  // ─────────────────────────────────────────────────────────────
  function saveLastInput(inp) {
    if (!inp) return;
    var slim = {
      y: inp.y, m: inp.m, d: inp.d,
      h: inp.unknownTime ? 12 : inp.h,
      min: inp.unknownTime ? 0 : inp.min,
      unknownTime: !!inp.unknownTime,
      cityId: inp.cityId || 'seoul',
      useTST: !!inp.useTST,
      dst: !!inp.dst,
      gender: normGender(inp.gender)
    };
    LS.set(LAST_INPUT_KEY, JSON.stringify(slim));
  }

  function loadLastInput() {
    var raw = LS.get(LAST_INPUT_KEY, '');
    if (!raw) return null;
    try {
      var p = JSON.parse(raw);
      var y = Number(p.y), m = Number(p.m), d = Number(p.d);
      if (!y || !m || !d || y < MIN_BIRTH_YEAR || y > MAX_BIRTH_YEAR) return null;
      if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null;
      var city = cityById(p.cityId || 'seoul');
      var unknown = !!p.unknownTime;
      var h = unknown ? 12 : Number(p.h);
      var min = unknown ? 0 : Number(p.min);
      if (!unknown && (isNaN(h) || isNaN(min) || h < 0 || h > 23 || min < 0 || min > 59)) return null;
      return {
        y: y, m: m, d: d, h: h, min: min, unknownTime: unknown,
        cityId: city.id, utcOffsetMin: city.utc, longitude: city.lon,
        useTST: p.useTST !== false && city.lon !== null && city.lon !== undefined,
        dst: !!p.dst && !!city.dst,
        gender: normGender(p.gender)
      };
    } catch (e) { return null; }
  }

  // Restore the last chart when the page is revisited without a URL hash
  // (e.g. coming back from Gumroad checkout). The "Edit birth details" button
  // still opens the prefilled form so another birthday can be entered.
  function restoreLastInput() {
    var last = loadLastInput();
    if (!last) return false;
    fillFormFromInput(last);
    state.input = last;
    state.chart = E.calc(last);
    saveHash();
    showResult();
    return true;
  }

  // ─────────────────────────────────────────────────────────────
  //  v1.8.1 — "View last reading" card on the clean home
  //  Shown only when insaengspo_last_input exists. Deleting clears
  //  ONLY the two saved-input keys (never unlock / language / art).
  // ─────────────────────────────────────────────────────────────
  function recentSummaryText(last) {
    var s = C.stems[E.calc(last).dayMaster];
    var dm = (s && s.title) ? (s.title[state.lang] || s.title.en) : '';
    var suffix = t('recentDmSuffix');
    var dateStr;
    if (state.lang === 'ko') {
      dateStr = last.y + '.' + pad2(last.m) + '.' + pad2(last.d);
    } else {
      try {
        dateStr = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
          .format(new Date(last.y, last.m - 1, last.d));
      } catch (e) { dateStr = last.y + '-' + pad2(last.m) + '-' + pad2(last.d); }
    }
    return dateStr + ' · ' + dm + ' ' + suffix;
  }

  function renderRecent() {
    var card = $('#recentCard');
    if (!card) return;
    var last = loadLastInput();
    var sumEl = $('#recentSummary');
    if (!last) {
      if (sumEl) sumEl.textContent = '';
      card.hidden = true;
      return;
    }
    if (sumEl) sumEl.textContent = recentSummaryText(last);
    card.hidden = false;
  }

  // Only the explicit tap on the card opens the saved reading
  function openRecentChart() {
    if (!restoreLastInput()) { renderRecent(); return; }
    restoreCompat();
  }

  function clearSavedRecord() {
    LS.remove(LAST_INPUT_KEY);
    LS.remove(COMPAT_PARTNER_KEY);
    renderRecent();
    showToast(t('recentDeleted'));
  }

  // ─────────────────────────────────────────────────────────────
  //  Result rendering
  // ─────────────────────────────────────────────────────────────
  function renderResult() {
    renderHead();
    renderPillars();
    renderDayMaster();
    renderElements();
    render2027();
    renderDaewoon();
    renderToday();
    renderCompat();
    renderShare();
    updateArtUI();
    updateKoShopPick();
  }

  function renderHead() {
    var ch = state.chart, inp = state.input, dm = ch.dayMaster, s = C.stems[dm];
    $('#resultTitle').textContent = s.title[state.lang];
    $('#resultNick').textContent = s.name[state.lang];

    var loc = locale();
    var dstr = new Intl.DateTimeFormat(loc, { year: 'numeric', month: 'short', day: 'numeric' })
      .format(new Date(inp.y, inp.m - 1, inp.d));
    var parts = [dstr];
    if (inp.unknownTime) parts.push(t('bornUnknown'));
    else parts.push(pad2(inp.h) + ':' + pad2(inp.min));
    parts.push(L(cityById(inp.cityId).name));
    if (ch.resolved.tstApplied && !inp.unknownTime) parts.push(t('trueSolar').replace(/ /g, '\u00A0') + '\u00A0' + ch.resolved.effectiveTime);
    if (inp.dst) parts.push('DST −1h');
    $('#resultBorn').textContent = parts.join(' · ');
  }

  function pillarCellHTML(cell) {
    var p = cell.p;
    var label = cell.label;
    var isDay = !!cell.isDay;
    if (!p) {
      return '<div class="pillar is-unknown" style="--el-color:#D8B46A">' +
        (isDay ? '<span class="pillar-you">' + esc(t('you')) + '</span>' : '') +
        '<span class="pillar-label">' + esc(label) + '</span>' +
        '<span class="pillar-glyph is-unknown">—</span>' +
        '<span class="pillar-sub">' + esc(t('unknownTimeCell')) + '</span>' +
        '<span class="pillar-branch"></span>' +
        '</div>';
    }
    var sIdx = p.stemIdx, bIdx = p.branchIdx;
    var stem = C.stems[sIdx], br = C.branches[bIdx];
    var color = elemColor(E.STEM_ELEM[sIdx]);
    var isKo = state.lang === 'ko';
    var yy = L(stem.yinYang);
    var bElem = L(C.elements[E.BRANCH_ELEM[bIdx]]);
    var animal = L(br.animal);

    var glyph, sub, branchTxt, glyphCls = '';
    if (state.showHanja) {
      glyph = E.STEMS[sIdx];
      glyphCls = ' is-hanja';
      sub = isKo ? stem.title.ko : stem.title.en;
      branchTxt = '<b>' + E.BRANCHES[bIdx] + '</b> ' + esc(animal + ' · ' + bElem);
    } else {
      glyph = isKo ? stem.title.ko : E.STEM_PINYIN[sIdx];
      sub = yy;
      branchTxt = isKo ? ('<b>' + esc(animal) + '</b> · ' + esc(bElem)) : (esc(animal) + ' · ' + esc(bElem));
    }
    return '<div class="pillar' + (isDay ? ' pillar-day' : '') + '" style="--el-color:' + color + '">' +
      (isDay ? '<span class="pillar-you">' + esc(t('you')) + '</span>' : '') +
      '<span class="pillar-label">' + esc(label) + '</span>' +
      '<span class="pillar-glyph' + glyphCls + '">' + esc(glyph) + '</span>' +
      '<span class="pillar-sub">' + esc(sub) + '</span>' +
      '<span class="pillar-branch">' + branchTxt + '</span>' +
      '<span class="pillar-dot"></span>' +
      '</div>';
  }

  function renderPillars() {
    var ch = state.chart;
    var cells = [
      { label: t('pillarYear'), p: ch.pillars.year },
      { label: t('pillarMonth'), p: ch.pillars.month },
      { label: t('pillarDay'), p: ch.pillars.day, isDay: true },
      { label: t('pillarHour'), p: ch.pillars.hour }
    ];
    $('#pillarsGrid').innerHTML = cells.map(pillarCellHTML).join('');
    var notes = [];
    if (!ch.pillars.hour) notes.push(t('unknownTimeNote'));
    if (ch.resolved.tstApplied && ch.pillars.hour) {
      notes.push(t('trueSolar') + ' ' + ch.resolved.effectiveTime + ' (' + t('clockTime') + ' ' +
        pad2(state.input.h) + ':' + pad2(state.input.min) + ')');
    }
    $('#pillarsNote').textContent = notes.join(' · ');
  }

  function renderDayMaster() {
    var dm = state.chart.dayMaster;
    var s = C.stems[dm];
    var isKo = state.lang === 'ko';
    var elKey = E.STEM_ELEM[dm];
    $('#dmTitle').textContent = s.title[state.lang];
    $('#dmNick').textContent = s.name[state.lang];
    var chip = $('#dmElemChip');
    chip.textContent = (state.showHanja ? E.STEMS[dm] + ' · ' : '') + L(s.yinYang);
    chip.style.setProperty('--el-color', elemColor(elKey));
    $('#dmStory').textContent = L(s.story);
    $('#dmStrengths').innerHTML = L(s.strengths).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('#dmLove').textContent = L(s.love);
    $('#dmWork').textContent = L(s.work);
    $('#dmShadow').textContent = L(s.shadow);
    $('#dmBalance').textContent = L(s.balance);
  }

  function radarSVG(w, elC) {
    var order = ['wood', 'fire', 'earth', 'metal', 'water'];
    var cx = 160, cy = 152, R = 88;
    var ang = function (i) { return -Math.PI / 2 + i * 2 * Math.PI / 5; };
    var maxW = 0;
    order.forEach(function (e) { if (w[e] > maxW) maxW = w[e]; });
    if (!maxW) maxW = 1;
    var out = '<svg viewBox="0 0 320 306" role="img" aria-label="Five element radar">';
    [0.25, 0.5, 0.75, 1].forEach(function (lv) {
      var pts = order.map(function (_, i) {
        return (cx + Math.cos(ang(i)) * R * lv).toFixed(1) + ',' + (cy + Math.sin(ang(i)) * R * lv).toFixed(1);
      }).join(' ');
      out += '<polygon class="radar-grid" points="' + pts + '"></polygon>';
    });
    order.forEach(function (_, i) {
      out += '<line class="radar-axis" x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(ang(i)) * R).toFixed(1) + '" y2="' + (cy + Math.sin(ang(i)) * R).toFixed(1) + '"></line>';
    });
    var valPts = order.map(function (e, i) {
      var ratio = Math.max(0.1, w[e] / maxW);
      return (cx + Math.cos(ang(i)) * R * ratio).toFixed(1) + ',' + (cy + Math.sin(ang(i)) * R * ratio).toFixed(1);
    }).join(' ');
    out += '<polygon class="radar-area" points="' + valPts + '"></polygon>';

    order.forEach(function (e, i) {
      var ratio = Math.max(0.1, w[e] / maxW);
      var vx = cx + Math.cos(ang(i)) * R * ratio;
      var vy = cy + Math.sin(ang(i)) * R * ratio;
      var col = elC[e];
      out += '<circle cx="' + vx.toFixed(1) + '" cy="' + vy.toFixed(1) + '" r="4.5" fill="' + col + '" stroke="#0B1020" stroke-width="1.5"></circle>';
      var lx = cx + Math.cos(ang(i)) * (R + 34);
      var ly = cy + Math.sin(ang(i)) * (R + 34);
      var anchor = Math.abs(Math.cos(ang(i))) < 0.2 ? 'middle' : (Math.cos(ang(i)) > 0 ? 'start' : 'end');
      var dyName = Math.sin(ang(i)) < -0.5 ? -4 : (Math.sin(ang(i)) > 0.5 ? 14 : 2);
      out += '<text class="radar-label" x="' + lx.toFixed(1) + '" y="' + (ly + dyName).toFixed(1) + '" text-anchor="' + anchor + '" style="fill:' + col + '">' + esc(L(C.elements[e])) + '</text>';
      out += '<text class="radar-val" x="' + lx.toFixed(1) + '" y="' + (ly + dyName + 14).toFixed(1) + '" text-anchor="' + anchor + '">×' + state.chart.elements.surface[e] + '</text>';
    });
    out += '</svg>';
    return out;
  }

  function renderElements() {
    var el = state.chart.elements;
    var order = ['wood', 'fire', 'earth', 'metal', 'water'];
    var col = {};
    order.forEach(function (e) { col[e] = elemColor(e); });
    $('#radarWrap').innerHTML = radarSVG(el.weighted, col);

    var maxW = Math.max.apply(null, order.map(function (e) { return el.weighted[e]; })) || 1;
    $('#barsList').innerHTML = order.map(function (e) {
      var pct = Math.max(4, Math.round(el.weighted[e] / maxW * 100));
      return '<div class="bar-row" style="--el-color:' + elemColor(e) + '">' +
        '<span class="bar-name"><i class="bar-dot"></i>' + esc(L(C.elements[e])) + ' <em>×' + el.surface[e] + '</em></span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + pct + '%"></span></span>' +
        '<span class="bar-val">' + el.weighted[e].toFixed(1) + '</span>' +
        '</div>';
    }).join('');

    var strengthLabel = { strong: t('strengthStrong'), balanced: t('strengthBalanced'), gentle: t('strengthGentle') }[el.strength.label];
    var chips = [
      '<span class="elem-chip" style="--el-color:' + elemColor(el.dominant) + '">' + esc(t('dominant')) + ' <b>' + esc(L(C.elements[el.dominant])) + '</b></span>',
      '<span class="elem-chip" style="--el-color:' + elemColor(el.weakest) + '">' + esc(t('weakest')) + ' <b>' + esc(L(C.elements[el.weakest])) + '</b></span>',
      '<span class="elem-chip">' + esc(t('strengthLabel')) + ' <b style="color:var(--gold-bright);--el-color:var(--gold-bright)">' + esc(strengthLabel) + '</b></span>'
    ];
    if (el.missing.length) {
      chips.push('<span class="elem-chip">' + esc(t('missingLabel')) + ' <b style="--el-color:var(--cream)">' +
        el.missing.map(function (e) { return esc(L(C.elements[e])); }).join(' · ') + '</b></span>');
    }
    $('#elemChips').innerHTML = chips.join('');
  }

  // 2027 card: in KO the locked 12-month guide points to the Korean full report
  // (Kakao direct sales). The license-key modal itself stays intact for
  // existing overseas key buyers (?key= / ?unlock=1 / "라이선스 키" link).
  function render2027() {
    var ch = state.chart, dm = ch.dayMaster;
    var y = C.year2027[dm];
    $('#y2027Kw').textContent = L(y.kw);
    $('#y2027Line').textContent = L(y.line);
    $('#y2027Tip').textContent = L(y.tip);

    // Ten gods: 丁 (stem index 3) over 未 (main hidden stem 己, index 5)
    var sky = tenGodName(E.tenGod(dm, 3));
    var earth = tenGodName(E.tenGod(dm, 5));
    var skyLabel = state.lang === 'ko' ? '하늘 정화' : 'Heaven · Ding Fire';
    var earthLabel = state.lang === 'ko' ? '땅 기토' : 'Earth · Ji Soil';
    $('#y2027TenGods').innerHTML =
      '<span class="tg-chip">' + esc(skyLabel) + ' · <b>' + esc(sky) + '</b></span>' +
      '<span class="tg-chip">' + esc(earthLabel) + ' · <b>' + esc(earth) + '</b></span>';

    var dayBranch = ch.pillars.day.branchIdx;
    var rel = C.branch2027[BRANCH2027_KEY[dayBranch] || 'other'];
    $('#y2027RelTag').textContent = L(rel.tag);
    $('#y2027RelLine').textContent = L(rel.line);

    var locked = $('#y2027Locked');
    var unlocked = $('#y2027Unlocked');
    if (state.unlocked) {
      locked.classList.add('hidden');
      unlocked.classList.remove('hidden');
      var wb = $('#unlockWelcome');
      if (wb) wb.hidden = !state.unlockWelcome;
      renderMonths2027();
    } else {
      locked.classList.remove('hidden');
      unlocked.classList.add('hidden');
      var rows = '';
      for (var i = 0; i < 5; i++) {
        rows += '<div class="fake-row"><span class="fake-month"></span><span class="fake-line"></span><span class="fake-tag"></span></div>';
      }
      $('#lockedPreview').innerHTML = rows;
    }
  }

  function renderMonths2027() {
    var ch = state.chart, dm = ch.dayMaster, isKo = state.lang === 'ko';
    $('#monthList').innerHTML = E.MONTHS_2027.map(function (m) {
      var stemIdx = E.STEMS.indexOf(m.gz[0]);
      var branchIdx = E.BRANCHES.indexOf(m.gz[1]);
      var tgKey = E.tenGod(dm, stemIdx);
      var ml = C.monthLines[tgKey];
      var mode = ml.mode;
      var monthName = isKo ? (m.month + '월') : MONTHS_EN[m.month - 1];
      var gzText;
      if (state.showHanja) gzText = m.gz;
      else if (isKo) gzText = C.stems[stemIdx].title.ko + ' · ' + C.branches[branchIdx].animal.ko;
      else gzText = E.STEM_PINYIN[stemIdx] + ' · ' + C.branches[branchIdx].animal.en;
      return '<li class="month-item">' +
        '<span class="month-num"><span class="month-name">' + esc(monthName) + '</span><span class="month-period">' + esc(m.period[state.lang]) + '</span></span>' +
        '<span class="month-body"><b>' + esc(tenGodName(tgKey)) + '<span class="month-gz">' + esc(gzText) + '</span></b>' + esc(L(ml)) + '</span>' +
        '<span class="mode-tag mode-' + mode + '">' + esc(L(C.modes2027[mode])) + '</span>' +
        '</li>';
    }).join('');
  }

  function renderDaewoon() {
    var dw = state.chart && state.chart.daewoon;
    var card = $('#daewoonCard');
    if (!dw || !card || !state.input) return;
    var isKo = state.lang === 'ko';
    var dirEl = $('#dwDir');
    var forward = dw.direction === 'forward';
    dirEl.textContent = forward ? (isKo ? '순행 →' : 'Forward →') : (isKo ? '역행 ←' : 'Backward ←');
    dirEl.setAttribute('data-direction', dw.direction);
    dirEl.classList.toggle('is-backward', !forward);
    card.setAttribute('data-direction', dw.direction);

    var startTxt = isKo
      ? (dw.startAgeYears + '세' + (dw.startAgeMonths ? ' ' + dw.startAgeMonths + '개월' : '') + '부터 · ' + dw.cycles[0].startYear + '년 시작')
      : ('from age ' + dw.startAgeYears + (dw.startAgeMonths ? 'y ' + dw.startAgeMonths + 'm' : '') + ' · starts ' + dw.cycles[0].startYear);
    $('#dwStart').textContent = startTxt;

    var note = $('#dwGenderNote');
    if (!dw.genderSpecified) {
      note.hidden = false;
      note.textContent = t('dwGenderNote');
    } else {
      note.hidden = true;
      note.textContent = '';
    }

    var ageNow = new Date().getFullYear() - state.input.y;
    var curIdx = -1;
    for (var i = 0; i < dw.cycles.length; i++) {
      if (ageNow >= dw.cycles[i].startAge && ageNow <= dw.cycles[i].endAge) curIdx = i;
    }
    $('#dwStrip').innerHTML = dw.cycles.map(function (c, i) {
      var glyph = state.showHanja
        ? (E.STEMS[c.stemIdx] + E.BRANCHES[c.branchIdx])
        : (isKo ? (C.stems[c.stemIdx].title.ko + '·' + C.branches[c.branchIdx].ko) : (E.STEM_PINYIN[c.stemIdx] + '·' + L(C.branches[c.branchIdx].animal)));
      return '<div class="dw-chip' + (i === curIdx ? ' is-now' : '') + '" data-gz="' + E.STEMS[c.stemIdx] + E.BRANCHES[c.branchIdx] + '">' +
        '<span class="dw-age">' + c.startAge + '–' + c.endAge + (isKo ? '세' : '') + '</span>' +
        '<span class="dw-gz"' + (state.showHanja ? ' style="font-family:var(--font-hanja)"' : '') + '>' + esc(glyph) + '</span>' +
        '<span class="dw-year">' + c.startYear + '</span>' +
        (i === curIdx ? '<span class="dw-now-tag">' + esc(t('dwNow')) + '</span>' : '') +
        '</div>';
    }).join('');
    var strip = $('#dwStrip');
    var nowChip = strip.querySelector('.dw-chip.is-now');
    if (nowChip && strip.scrollTo) {
      try { strip.scrollTo({ left: Math.max(0, nowChip.offsetLeft - strip.offsetLeft - 12), behavior: 'auto' }); } catch (e) { /* ignore */ }
    }
  }

  function renderToday() {
    var ch = state.chart, dm = ch.dayMaster;
    var today = E.todayKst(Date.now());
    var tgKey = E.tenGod(dm, today.stemIdx);
    var isKo = state.lang === 'ko';
    var dObj = new Date(today.y, today.m - 1, today.d);
    $('#todayDate').textContent = new Intl.DateTimeFormat(locale(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(dObj);
    var stemName = isKo ? C.stems[today.stemIdx].title.ko : (E.STEM_PINYIN[today.stemIdx] + ' ' + L(C.elements[E.STEM_ELEM[today.stemIdx]]));
    var animal = L(C.branches[today.branchIdx].animal);
    var pillarTxt = isKo
      ? stemName + ' · ' + animal + '의 날'
      : stemName + ' · ' + animal + ' day';
    $('#todayPillar').textContent = pillarTxt + ' — ' + tenGodName(tgKey);
    $('#todayLine').textContent = L(C.todayLines[tgKey]);
  }

  // ─────────────────────────────────────────────────────────────
  //  Share card
  // ─────────────────────────────────────────────────────────────
  function buildShareModel() {
    var ch = state.chart, dm = ch.dayMaster, s = C.stems[dm], isKo = state.lang === 'ko';
    var order = ['wood', 'fire', 'earth', 'metal', 'water'];
    var maxW = Math.max.apply(null, order.map(function (e) { return ch.elements.weighted[e]; })) || 1;
    var labels = [t('pillarYear'), t('pillarMonth'), t('pillarDay'), t('pillarHour')];
    if (!isKo) labels = labels.map(function (x) { return x.toUpperCase(); });
    var keys = ['year', 'month', 'day', 'hour'];
    var pillars = keys.map(function (k, i) {
      var p = ch.pillars[k];
      if (!p) return { label: labels[i], unknown: true };
      var stem = C.stems[p.stemIdx];
      var yy = L(stem.yinYang);
      var animal = L(C.branches[p.branchIdx].animal);
      var bElem = L(C.elements[E.BRANCH_ELEM[p.branchIdx]]);
      var glyph = state.showHanja ? null : (isKo ? stem.title.ko : E.STEM_PINYIN[p.stemIdx]);
      if (!isKo && !state.showHanja) glyph = stem.title[state.lang].split(' ')[0]; // "Ding Fire" → "Ding"
      if (isKo && !state.showHanja) glyph = stem.title.ko;
      return {
        label: labels[i], glyph: glyph, hanja: E.STEMS[p.stemIdx],
        sub: yy,
        branch: state.showHanja ? (E.BRANCHES[p.branchIdx] + ' · ' + animal + ' · ' + bElem) : (animal + ' · ' + bElem),
        color: elemColor(E.STEM_ELEM[p.stemIdx]),
        isDay: i === 2, unknown: false
      };
    });
    var title = state.showHanja
      ? (isKo ? E.STEMS[dm] + ' ' + s.title.ko : E.STEMS[dm] + ' ' + s.title.en)
      : s.title[state.lang];
    return {
      lang: state.lang,
      wordmark: 'INSAENGSPO',
      tag: isKo ? '한국 사주 · KOREAN SAJU' : 'KOREAN SAJU · 사주',
      eyebrow: isKo ? '나의 일간' : 'MY DAY MASTER',
      title: title,
      nick: s.name[state.lang],
      showHanja: state.showHanja,
      youLabel: t('you'),
      pillars: pillars,
      elementsLabel: isKo ? '오행 밸런스' : 'FIVE ELEMENTS',
      elements: order.map(function (e) {
        return {
          name: L(C.elements[e]),
          value: ch.elements.weighted[e].toFixed(1),
          ratio: ch.elements.weighted[e] / maxW,
          color: elemColor(e)
        };
      }),
      y2027Label: '2027 · RED FIRE GOAT · 정미년',
      y2027Keyword: L(C.year2027[dm].kw),
      y2027Sub: isKo ? '나의 2027 키워드 · 2027.2.4 입춘부터' : 'Your 2027 keyword · begins Feb 4, 2027',
      footer: isKo ? '인생스포 · Korean Saju' : 'Insaengspo · Korean Saju · 인생스포',
      disclaimer: isKo ? '자기 성찰과 오락 목적의 안내이며 의료·법률·재무 조언이 아닙니다.' : 'For reflection & entertainment purposes only.',
      disclaimer2: isKo ? 'For reflection & entertainment only — not medical, legal or financial advice.' : 'Not medical, legal, or financial advice.'
    };
  }

  function renderShare() {
    var canvas = $('#shareCanvas');
    if (!canvas || !ShareCard) return;
    try {
      var p = ShareCard.render(canvas, buildShareModel());
      if (p && p.catch) p.catch(function () { /* ignore render errors */ });
    } catch (e) { /* ignore */ }
  }

  async function downloadCard() {
    var canvas = $('#shareCanvas');
    try {
      var blob = await ShareCard.toBlob(canvas);
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'insaengspo-day-master-' + E.STEM_PINYIN[state.chart.dayMaster].toLowerCase() + '.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      showToast(t('cardReady'));
    } catch (e) { /* ignore */ }
  }

  function currentShareUrl() {
    var base = (CFG.siteUrl || '').replace(/\/+$/, '');
    if (base) return base + '/' + (location.hash || '');
    return location.href;
  }

  function copyLink() {
    var url = currentShareUrl();
    var done = function () { showToast(t('linkCopied')); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { legacyCopy(url, done); });
    } else {
      legacyCopy(url, done);
    }
  }
  function legacyCopy(text, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      done();
    } catch (e) { /* ignore */ }
  }

  function updateShareButton() {
    var btn = $('#shareBtn');
    if (!btn) return;
    if (navigator.share) btn.classList.remove('hidden');
    else btn.classList.add('hidden');
  }

  async function nativeShare() {
    try {
      var canvas = $('#shareCanvas');
      var blob = await ShareCard.toBlob(canvas);
      var data = { title: t('shareTitleText'), text: t('shareText') };
      if (blob) {
        var file = new File([blob], 'insaengspo-day-master.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          data.files = [file];
          data.url = currentShareUrl();
        } else {
          data.url = currentShareUrl();
        }
      } else {
        data.url = currentShareUrl();
      }
      await navigator.share(data);
    } catch (e) { /* user cancelled */ }
  }

  // ─────────────────────────────────────────────────────────────
  //  Custom Saju Art 3-Pack — gallery, style/format picker, lightbox, order
  // ─────────────────────────────────────────────────────────────
  var ART_ICON_ZOOM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ART_ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function artStyleDef(id) {
    for (var i = 0; i < ART_STYLES.length; i++) if (ART_STYLES[i].id === id) return ART_STYLES[i];
    return ART_STYLES[0];
  }
  function artFormatDef(id) {
    for (var i = 0; i < ART_FORMATS.length; i++) if (ART_FORMATS[i].id === id) return ART_FORMATS[i];
    return ART_FORMATS[0];
  }
  function artImg(setIdx, cardIdx) {
    return './assets/art/art-' + ART_SETS[setIdx] + '-0' + (cardIdx + 1) + '.webp';
  }
  function artSetNameKey(setIdx) { return setIdx === 0 ? 'artSetEditorial' : 'artSetMystic'; }
  function artPiecesText() {
    return ART_CARDS.map(function (c, i) { return ART_NUMS[i] + ' ' + t('artCard' + (i + 1) + 'Title'); }).join(' · ');
  }
  function artDmText(long) {
    if (!state.chart) return '';
    var s = C.stems[state.chart.dayMaster];
    return long ? (s.title[state.lang] + ' · ' + s.name[state.lang]) : s.title[state.lang];
  }
  function artSummaryHTML() {
    var parts = [];
    if (state.chart) {
      parts.push('<span class="art-summary-dm">' + esc(t('artSummaryDm') + ' · ' + artDmText(false)) + '</span>');
    } else {
      parts.push('<span class="art-summary-dm is-empty">' + esc(t('artSummaryNoDm')) + '</span>');
    }
    parts.push('<span>' + esc(t(artStyleDef(artState.style).nameKey)) + '</span>');
    var f = artFormatDef(artState.format);
    parts.push('<span>' + esc(t(f.nameKey) + ' (' + f.ratio + ')') + '</span>');
    return parts.join('<i aria-hidden="true">·</i>');
  }

  function artGalleryHTML() {
    var cards = ART_CARDS.map(function (c, i) {
      var title = t('artCard' + (i + 1) + 'Title');
      return '<button type="button" class="art-card" data-art-open="' + i + '" aria-label="' + esc(title + ' — ' + t('artZoom')) + '">' +
        '<span class="art-thumb">' +
          '<img src="' + artImg(artState.set, i) + '" alt="" width="720" height="1280" loading="lazy" decoding="async">' +
          '<span class="art-num" aria-hidden="true">0' + (i + 1) + '</span>' +
          '<span class="art-zoom" aria-hidden="true">' + ART_ICON_ZOOM + '</span>' +
        '</span>' +
        '<span class="art-name">' + esc(title) + '</span>' +
        '<span class="art-desc">' + esc(t('artCard' + (i + 1) + 'Desc')) + '</span>' +
        '</button>';
    }).join('');

    var sets = ART_SETS.map(function (s, i) {
      var on = artState.set === i;
      return '<button type="button" class="art-seg-btn' + (on ? ' is-active' : '') + '" role="tab" data-art-set="' + i + '" aria-selected="' + (on ? 'true' : 'false') + '">' + esc(t(artSetNameKey(i))) + '</button>';
    }).join('');

    var styles = ART_STYLES.map(function (o) {
      var on = artState.style === o.id;
      return '<button type="button" class="art-opt' + (on ? ' is-active' : '') + '" role="radio" data-art-style="' + o.id + '" aria-checked="' + (on ? 'true' : 'false') + '">' +
        '<span class="art-opt-dot art-dot-' + o.id + '" aria-hidden="true"></span>' +
        '<span class="art-opt-body"><span class="art-opt-name">' + esc(t(o.nameKey)) + '</span><span class="art-opt-desc">' + esc(t(o.descKey)) + '</span></span>' +
        '<span class="art-opt-check" aria-hidden="true">' + ART_ICON_CHECK + '</span>' +
        '</button>';
    }).join('');

    var formats = ART_FORMATS.map(function (o) {
      var on = artState.format === o.id;
      return '<button type="button" class="art-opt art-opt-format' + (on ? ' is-active' : '') + '" role="radio" data-art-format="' + o.id + '" aria-checked="' + (on ? 'true' : 'false') + '">' +
        '<span class="art-ratio" aria-hidden="true">' + o.ratio + '</span>' +
        '<span class="art-ratio-name">' + esc(t(o.nameKey)) + '</span>' +
        '</button>';
    }).join('');

    return '<div class="art-head">' +
        '<p class="eyebrow">' + esc(t('artEyebrow')) + '</p>' +
        '<h2 class="section-title">' + esc(t('artTitle')) + '</h2>' +
        '<p class="hero-sub small">' + esc(t('artSub')) + '</p>' +
      '</div>' +
      '<div class="card art-samples">' +
        '<div class="art-sets">' +
          '<span class="art-sets-label">' + esc(t('artSamplesLabel')) + '</span>' +
          '<div class="art-seg" role="tablist" aria-label="' + esc(t('artSamplesLabel')) + '">' + sets + '</div>' +
        '</div>' +
        '<div class="art-grid">' + cards + '</div>' +
        '<p class="fine">' + esc(t('artSampleNote')) + '</p>' +
      '</div>' +
      '<div class="card art-config">' +
        '<div class="art-config-block">' +
          '<h3 class="art-config-title">' + esc(t('artStyleLabel')) + '</h3>' +
          '<div class="art-opts" role="radiogroup" aria-label="' + esc(t('artStyleLabel')) + '">' + styles + '</div>' +
        '</div>' +
        '<div class="art-config-block">' +
          '<h3 class="art-config-title">' + esc(t('artFormatLabel')) + '</h3>' +
          '<div class="art-opts art-opts-format" role="radiogroup" aria-label="' + esc(t('artFormatLabel')) + '">' + formats + '</div>' +
        '</div>' +
        '<div class="art-summary" aria-live="polite">' +
          '<span class="art-summary-label">' + esc(t('artSummaryLabel')) + '</span>' +
          '<p class="art-summary-line" data-art-summary></p>' +
        '</div>' +
        '<button class="btn btn-gold btn-block" type="button" data-art-order>' + esc(t('artOrderBtn')) + '</button>' +
        '<p class="fine center">' + esc(t('artOrderNote')) + '</p>' +
      '</div>';
  }

  function buildArtGalleries() {
    $$('[data-art-gallery]').forEach(function (host) {
      host.innerHTML = artGalleryHTML();
    });
    updateArtUI();
  }

  function updateArtUI() {
    $$('[data-art-gallery]').forEach(function (host) {
      var setLabel = t(artSetNameKey(artState.set));
      $$('.art-card', host).forEach(function (btn, i) {
        var img = $('img', btn);
        if (!img) return;
        var title = t('artCard' + (i + 1) + 'Title');
        var src = artImg(artState.set, i);
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
        img.alt = title + ' · ' + setLabel + ' (' + t('artSampleWord') + ')';
        btn.setAttribute('aria-label', title + ' — ' + t('artZoom'));
      });
      $$('[data-art-set]', host).forEach(function (b) {
        var on = Number(b.getAttribute('data-art-set')) === artState.set;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      $$('[data-art-style]', host).forEach(function (b) {
        var on = b.getAttribute('data-art-style') === artState.style;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      $$('[data-art-format]', host).forEach(function (b) {
        var on = b.getAttribute('data-art-format') === artState.format;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      var sum = $('[data-art-summary]', host);
      if (sum) sum.innerHTML = artSummaryHTML();
    });
  }

  function setArtSet(idx) {
    if (idx !== 0 && idx !== 1) return;
    if (artState.set === idx) return;
    artState.set = idx;
    updateArtUI();
  }
  function setArtStyle(id) {
    var def = artStyleDef(id);
    if (artState.style === def.id) return;
    artState.style = def.id;
    LS.set('insaengspo_art_style', def.id);
    updateArtUI();
  }
  function setArtFormat(id) {
    var def = artFormatDef(id);
    if (artState.format === def.id) return;
    artState.format = def.id;
    LS.set('insaengspo_art_format', def.id);
    updateArtUI();
  }

  function openLightbox(cardIdx) {
    artState.lightboxCard = Math.max(0, Math.min(ART_CARDS.length - 1, cardIdx));
    renderLightbox();
    openModal('artLightbox');
  }
  function stepLightbox(dir) {
    var n = ART_CARDS.length;
    artState.lightboxCard = (artState.lightboxCard + dir + n) % n;
    renderLightbox();
  }
  function renderLightbox() {
    var i = artState.lightboxCard;
    var title = t('artCard' + (i + 1) + 'Title');
    var setLabel = t(artSetNameKey(artState.set));
    var img = $('#lightboxImg');
    if (img) {
      var src = artImg(artState.set, i);
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
      img.alt = title + ' · ' + setLabel + ' (' + t('artSampleWord') + ')';
    }
    $('#lightboxEyebrow').textContent = t('artSampleWord') + ' · ' + setLabel + ' · 0' + (i + 1) + ' / 03';
    $('#lightboxTitle').textContent = title;
    $('#lightboxDesc').textContent = t('artCard' + (i + 1) + 'Long');
    $('#lightboxCount').textContent = (i + 1) + ' / ' + ART_CARDS.length;
  }

  function artOrderUrl() {
    var base = (CFG.gumroad && CFG.gumroad.art) || '';
    if (!base) return '';
    var q = ['style=' + encodeURIComponent(artState.style), 'format=' + encodeURIComponent(artState.format)];
    if (state.chart) q.push('dm=' + encodeURIComponent(E.STEM_PINYIN[state.chart.dayMaster]));
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + q.join('&');
  }
  function artOrderText() {
    var f = artFormatDef(artState.format);
    return [
      t('artCopyTitle'),
      t('artOrderDmLabel') + ': ' + (state.chart ? artDmText(true) : t('artOrderDmUnknown')),
      t('artStyleLabel') + ': ' + t(artStyleDef(artState.style).nameKey),
      t('artFormatLabel') + ': ' + t(f.nameKey) + ' (' + f.ratio + ')',
      t('artOrderPiecesLabel') + ': ' + artPiecesText(),
      t('artOrderTotalLabel') + ': ' + (state.lang === 'ko' ? '+5,000원' : '+$4.99'),
      t('artCopyDisclaimer')
    ].join('\n');
  }
  function fillArtOrderModal() {
    var dm = $('#artOrderDm'); if (dm) dm.textContent = state.chart ? artDmText(true) : t('artOrderDmUnknown');
    var st = $('#artOrderStyle'); if (st) st.textContent = t(artStyleDef(artState.style).nameKey);
    var f = artFormatDef(artState.format);
    var fm = $('#artOrderFormat'); if (fm) fm.textContent = t(f.nameKey) + ' (' + f.ratio + ')';
    var pc = $('#artOrderPieces'); if (pc) pc.textContent = artPiecesText();
  }
  function orderArt() {
    // KO: the art 3-pack is a +5,000원 add-on ordered through Kakao 1:1
    if (state.lang === 'ko') { koApply('art'); return; }
    var url = artOrderUrl();
    if (url) {
      var text = artOrderText();
      var done = function () { showToast(t('artCopyDone')); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
      } else {
        legacyCopy(text, done);
      }
      window.open(url, '_blank', 'noopener');
      return;
    }
    fillArtOrderModal();
    openModal('artOrderModal');
  }
  function copyArtOrder() {
    var text = artOrderText();
    var done = function () { showToast(t('artCopyDone')); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
    } else {
      legacyCopy(text, done);
    }
  }

  // ─────────────────────────────────────────────────────────────
  //  Products / checkout
  // ─────────────────────────────────────────────────────────────
  function buildProducts() {
    var host = $('#products');
    var koHost = $('#koShop');
    if (!host) return;
    if (state.lang === 'ko') {
      // KO two-track: free reading stays free; only the paid shop below
      // switches from Gumroad ($) to the KRW Kakao direct-sales cards.
      host.innerHTML = '';
      host.classList.add('hidden');
      if (koHost) {
        koHost.innerHTML = koShopHTML();
        koHost.classList.remove('hidden');
      }
      updateKoShopPick();
      return;
    }
    if (koHost) { koHost.innerHTML = ''; koHost.classList.add('hidden'); }
    host.classList.remove('hidden');
    var uiProducts = C.ui[state.lang].products;
    host.innerHTML = C.products.map(function (p) {
      var info = uiProducts[p.id];
      var isBest = p.tag === 'best';
      var showLaunch = (p.id === 'forecast' || p.id === 'story');
      return '<article class="product' + (isBest ? ' product-best' : '') + '">' +
        (isBest ? '<span class="product-badge">' + esc(t('bestValue')) + '</span>' : '') +
        '<div class="product-top">' +
          '<h3 class="product-title">' + esc(info.title) + '</h3>' +
          '<div class="product-price">' +
            '<div class="price-now">' + esc(p.price) + '</div>' +
            (p.was ? '<div class="price-was">' + esc(t('regPrice')) + ' ' + esc(p.was) + '</div>' : '') +
            (showLaunch ? '<div class="price-launch">' + esc(t('launchPrice')) + '</div>' : '') +
          '</div>' +
        '</div>' +
        '<p class="product-desc">' + esc(info.desc) + '</p>' +
        '<button class="btn btn-gold" type="button" data-product="' + esc(p.id) + '">' +
          esc(p.price.charAt(0) === '+' ? t('productCtaAdd') : t('productCta')) + ' · ' + esc(p.price) +
        '</button>' +
        '</article>';
    }).join('');
  }

  function checkout(id) {
    var url = CFG.gumroad && CFG.gumroad[id];
    if (url) {
      window.open(url, '_blank', 'noopener');
      return;
    }
    openModal('demoModal');
  }

  // ─────────────────────────────────────────────────────────────
  //  Korean direct-sales track (KO mode only) — 카톡 1:1 직판
  //  · Product cards in KRW (9,900 / 19,900 / 29,900 / +5,000)
  //  · One-tap handoff: copy the birth info + Day Master + chart line
  //    and jump straight into the 1:1 Kakao open chat
  //  · Secondary: the full guide & application form page
  // ─────────────────────────────────────────────────────────────
  function koProductById(id) {
    var list = KO_DIRECT.products || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[1] || list[0] || { id: 'full', title: '', price: '', note: '', desc: '', cta: '' };
  }
  function koPillarShort(p) {
    if (!p) return '';
    return C.stems[p.stemIdx].title.ko + '·' + C.branches[p.branchIdx].ko;
  }
  function koBirthSummary() {
    if (!state.input || !state.chart) return null;
    var inp = state.input, ch = state.chart, city = cityById(inp.cityId);
    var birth = inp.y + '년 ' + inp.m + '월 ' + inp.d + '일' + (inp.unknownTime ? '' : ' ' + pad2(inp.h) + ':' + pad2(inp.min));
    var tst;
    if (inp.unknownTime) tst = t('koTstUnknown');
    else if (ch.resolved.tstApplied) tst = t('koTstOn') + ' (시계 ' + pad2(inp.h) + ':' + pad2(inp.min) + ' → 진태양시 ' + ch.resolved.effectiveTime + ')';
    else tst = t('koTstOff');
    var dmS = C.stems[ch.dayMaster];
    var keys = ['year', 'month', 'day', 'hour'];
    var gz = keys.map(function (k) {
      var p = ch.pillars[k];
      return p ? koPillarShort(p) : null;
    }).filter(Boolean).join(' / ');
    var hasHour = !!ch.pillars.hour;
    return {
      birth: birth,
      gender: genderLabel(inp.gender, 'ko'),
      place: L(city.name) + (inp.dst ? ' · 서머타임 보정' : ''),
      tst: tst,
      dm: dmS.title.ko + ' (' + dmS.name.ko + ')',
      gz: gz,
      gzTail: hasHour ? '(년·월·일·시)' : '(년·월·일 · 시주 모름)'
    };
  }
  function koArtChoiceText() {
    var f = artFormatDef(artState.format);
    return t(artStyleDef(artState.style).nameKey) + ' · ' + t(f.nameKey) + ' (' + f.ratio + ')';
  }
  function buildKoInfoText(productId) {
    var p = koProductById(productId || state.koPick);
    var lines = ['[인생스포 신청 문의]'];
    lines.push('· 상품: ' + p.title + ' — ' + p.price);
    var b = koBirthSummary();
    if (b) {
      lines.push('· 생년월일시: ' + b.birth + ' (양력)');
      lines.push('· 성별: ' + b.gender);
      lines.push('· 출생지: ' + b.place);
      lines.push('· 진태양시 보정: ' + b.tst);
      lines.push('· 일간: ' + b.dm);
      lines.push('· 사주 원국: ' + b.gz + ' ' + b.gzTail);
    } else {
      lines.push('· 생년월일시: (사주를 본 뒤 자동으로 담겨요)');
    }
    if (p.id === 'art') lines.push('· 사주 아트 3종: ' + koArtChoiceText());
    if (p.id === 'compat' && state.compat && state.compatPartner) {
      lines.push('· 상대: ' + koBirthLine(state.compatPartner, E.calc(state.compatPartner)));
      lines.push('· 일간 케미: ' + state.compat.a.title.ko + ' × ' + state.compat.b.title.ko + ' — ' + state.compat.score + '% · ' + state.compat.keyword.ko);
    }
    lines.push('— 이 내용으로 신청할게요.');
    return lines.join('\n');
  }
  function koPreviewHTML() {
    var p = koProductById(state.koPick);
    var html = '<span class="ko-preview-label">' + esc(t('koPreviewLabel')) + '</span>';
    var b = koBirthSummary();
    if (b) {
      html += '<p>생년월일시 ' + esc(b.birth) + ' (양력) · ' + esc(b.gender) + ' · ' + esc(b.place) + '</p>';
      html += '<p>' + esc(state.input.unknownTime ? b.tst : ('진태양시 ' + b.tst)) + '</p>';
      html += '<p>일간 <b>' + esc(b.dm) + '</b> · 원국 ' + esc(b.gz) + '</p>';
    } else {
      html += '<p>' + esc(t('koPreviewNoChart')) + '</p>';
    }
    html += '<p>' + esc(t('koPickPrefix')) + ' <b>' + esc(p.title + ' — ' + p.price) + '</b></p>';
    if (p.id === 'art') html += '<p>' + esc(t('koArtLabel')) + ' <b>' + esc(koArtChoiceText()) + '</b></p>';
    return html;
  }
  function koShopHTML() {
    var list = KO_DIRECT.products || [];
    var cards = list.map(function (p) {
      var isBest = p.tag === 'best';
      return '<article class="product ko-product' + (isBest ? ' product-best' : '') + '" data-ko-card="' + esc(p.id) + '">' +
        (isBest ? '<span class="product-badge">' + esc(t('bestValue')) + '</span>' : '') +
        '<div class="product-top">' +
          '<h3 class="product-title">' + esc(p.title) + '</h3>' +
          '<div class="product-price">' +
            '<div class="price-now">' + esc(p.price) + '</div>' +
            '<div class="price-launch">' + esc(p.note) + '</div>' +
          '</div>' +
        '</div>' +
        '<p class="product-desc">' + esc(p.desc) + '</p>' +
        '<button class="btn btn-gold" type="button" data-ko-apply="' + esc(p.id) + '">' + esc(p.cta) + ' · ' + esc(p.price) + '</button>' +
        '</article>';
    }).join('');

    var convert = '<div class="card ko-convert" id="koConvert">' +
      '<p class="eyebrow">' + esc(t('koConvertEyebrow')) + '</p>' +
      '<h3 class="ko-convert-title">' + esc(t('koConvertTitle')) + '</h3>' +
      '<p class="ko-convert-desc">' + esc(t('koConvertDesc')) + '</p>' +
      '<div class="ko-info-preview" id="koInfoPreview">' + koPreviewHTML() + '</div>' +
      '<div class="ko-convert-actions">' +
        '<button class="btn btn-gold btn-block" id="koCopyInfoBtn" type="button">' + esc(t('koCopyBtn')) + '</button>' +
        '<a class="btn btn-ghost btn-block ko-kakao" id="koKakaoBtn" href="' + esc(KO_KAKAO_URL) + '" target="_blank" rel="noopener">' + esc(t('koKakaoBtn')) + '</a>' +
        '<a class="link-btn center ko-apply-link" id="koApplyLink" href="' + esc(KO_APPLY_URL) + '" target="_blank" rel="noopener">' + esc(t('koApplyLink')) + '</a>' +
      '</div>' +
      '<ul class="ko-notes">' +
        '<li>' + esc(t('koNoteFee')) + '</li>' +
        '<li>' + esc(t('koNotePrivacy')) + '</li>' +
        '<li>' + esc(t('koNoteAi')) + '</li>' +
      '</ul>' +
      '</div>';

    // Quiet goods banner at the very bottom of the KO direct-sales section.
    // Rendered only by koShopHTML(), so EN mode never contains it.
    var goods = '<aside class="ko-goods" id="koGoodsBanner" aria-label="' + esc(t('koGoodsLabel')) + '">' +
      '<p class="ko-goods-title">' + esc(t('koGoodsTitle')) + '</p>' +
      '<p class="ko-goods-desc">' + esc(t('koGoodsDesc')) + '</p>' +
      '<a class="ko-goods-link" id="koGoodsLink" href="' + esc(KO_GOODS_URL) + '" target="_blank" rel="noopener noreferrer">' +
        '<span>' + esc(t('koGoodsBtn')) + '</span><span class="ko-goods-arrow" aria-hidden="true">→</span>' +
      '</a>' +
      '</aside>';

    return cards + convert + goods;
  }
  function updateKoShopPick() {
    if (state.lang !== 'ko') return;
    $$('.ko-product').forEach(function (card) {
      card.classList.toggle('is-picked', card.getAttribute('data-ko-card') === state.koPick);
    });
    var prev = $('#koInfoPreview');
    if (prev) prev.innerHTML = koPreviewHTML();
  }
  function copyPlainText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
    } else {
      legacyCopy(text, done);
    }
  }
  function koCopyInfo() {
    copyPlainText(buildKoInfoText(state.koPick), function () { showToast(t('koCopiedToast')); });
  }
  // One tap: copy the inquiry text, then open the 1:1 Kakao open chat.
  function koApply(id) {
    var p = koProductById(id);
    state.koPick = p.id;
    updateKoShopPick();
    copyPlainText(buildKoInfoText(p.id), function () {
      showToast(t('koAppliedToast').replace('{name}', p.title));
    });
    window.open(KO_KAKAO_URL, '_blank', 'noopener');
  }

  // ─────────────────────────────────────────────────────────────
  //  Couple Compatibility (v1.7.0) — free chemistry + locked full report
  // ─────────────────────────────────────────────────────────────
  function compatPick(o) {
    if (o === null || o === undefined) return '';
    if (typeof o === 'string') return o;
    return o[state.lang] !== undefined ? o[state.lang] : (o.en || o.ko || '');
  }

  function buildCompatDateSelects(keep) {
    var ySel = $('#compatYear'), mSel = $('#compatMonth'), dSel = $('#compatDay');
    if (!ySel || !mSel || !dSel) return;
    var cur = keep || { y: ySel.value, m: mSel.value, d: dSel.value };
    var top = new Date().getFullYear();
    if (cur.y) top = Math.max(top, Number(cur.y));
    top = Math.min(top, MAX_BIRTH_YEAR);
    var yHtml = '<option value="">' + esc(t('yearLabel')) + '</option>';
    for (var y = top; y >= MIN_BIRTH_YEAR; y--) {
      yHtml += '<option value="' + y + '">' + (state.lang === 'ko' ? y + '년' : String(y)) + '</option>';
    }
    ySel.innerHTML = yHtml;
    ySel.value = (cur.y && Number(cur.y) >= MIN_BIRTH_YEAR && Number(cur.y) <= top) ? String(Number(cur.y)) : '';
    var mHtml = '<option value="">' + esc(t('monthLabel')) + '</option>';
    for (var m = 1; m <= 12; m++) {
      var ml = state.lang === 'ko' ? m + '월' : MONTHS_EN[m - 1] + ' (' + m + ')';
      mHtml += '<option value="' + pad2(m) + '">' + ml + '</option>';
    }
    mSel.innerHTML = mHtml;
    mSel.value = (cur.m && Number(cur.m) >= 1 && Number(cur.m) <= 12) ? pad2(Number(cur.m)) : '';
    ySel.setAttribute('aria-label', t('compatPartnerLabel') + ' ' + t('yearLabel'));
    mSel.setAttribute('aria-label', t('compatPartnerLabel') + ' ' + t('monthLabel'));
    dSel.setAttribute('aria-label', t('compatPartnerLabel') + ' ' + t('dayLabel'));
    refreshCompatDaySelect(cur.d);
  }

  function refreshCompatDaySelect(desiredDay) {
    var ySel = $('#compatYear'), mSel = $('#compatMonth'), dSel = $('#compatDay');
    if (!dSel) return;
    var y = Number((ySel && ySel.value) || 0);
    var m = Number((mSel && mSel.value) || 0);
    var maxD = daysInMonth(y, m);
    var want = desiredDay !== undefined && desiredDay !== null ? Number(desiredDay || 0) : Number(dSel.value || 0);
    if (want > maxD) want = maxD;
    var dHtml = '<option value="">' + esc(t('dayLabel')) + '</option>';
    for (var d = 1; d <= maxD; d++) {
      dHtml += '<option value="' + pad2(d) + '">' + (state.lang === 'ko' ? d + '일' : String(d)) + '</option>';
    }
    dSel.innerHTML = dHtml;
    dSel.value = want ? pad2(want) : '';
    ['#compatYear', '#compatMonth', '#compatDay'].forEach(function (sel) {
      var el = $(sel); if (el) el.classList.toggle('is-placeholder', !el.value);
    });
  }

  function updateCompatTimeRow() {
    var unknown = $('#compatTimeUnknown') ? $('#compatTimeUnknown').checked : true;
    var ti = $('#compatTime');
    if (ti) ti.disabled = unknown;
    var tf = $('#compatTimeField');
    if (tf) tf.style.opacity = unknown ? '0.45' : '1';
  }

  function updateCompatMe() {
    var host = $('#compatMe');
    if (!host) return;
    if (!state.chart || !state.input) {
      host.innerHTML = '<p class="compat-me-empty">' + esc(t('compatMeNone')) + '</p>';
      return;
    }
    var dm = state.chart.dayMaster;
    var s = C.stems[dm];
    var elKey = E.STEM_ELEM[dm];
    var inp = state.input;
    var birth = inp.y + '.' + pad2(inp.m) + '.' + pad2(inp.d);
    host.innerHTML = '<div class="compat-me-row" style="--el-color:' + elemColor(elKey) + '">' +
      '<span class="compat-me-chip">' + esc(t('compatMeLabel')) + '</span>' +
      '<span class="compat-me-name">' + esc(s.title[state.lang] + ' · ' + s.name[state.lang]) + '</span>' +
      '<span class="compat-me-date">' + esc(birth) + '</span>' +
      '</div>' +
      '<div class="compat-me-gender">' +
        '<span class="field-label">' + esc(t('compatOwnGender')) + '</span>' +
        '<div class="gender-chips gender-chips-sm" id="compatOwnGenderChips" role="radiogroup" aria-label="' + esc(t('compatOwnGender')) + '">' + genderChipsHTML(inp.gender) + '</div>' +
      '</div>';
  }

  function readCompatForm() {
    var y = Number(($('#compatYear') || {}).value || 0);
    var m = Number(($('#compatMonth') || {}).value || 0);
    var d = Number(($('#compatDay') || {}).value || 0);
    if (!y || !m || !d) return { error: t('compatErrDate') };
    if (y < MIN_BIRTH_YEAR || y > MAX_BIRTH_YEAR) return { error: t('compatErrRange') };
    if (d > daysInMonth(y, m)) return { error: t('compatErrDate') };
    var unknown = $('#compatTimeUnknown').checked;
    var timeVal = $('#compatTime').value;
    var h = 12, min = 0;
    if (!unknown) {
      if (!timeVal) return { error: t('compatErrTime') };
      var tp = timeVal.split(':').map(Number);
      h = tp[0]; min = tp[1];
      if (isNaN(h) || isNaN(min)) return { error: t('compatErrTime') };
    }
    var own = state.input || { cityId: 'seoul', useTST: true };
    var city = cityById(own.cityId || 'seoul');
    var useTST = (own.useTST !== false) && city.lon !== null && city.lon !== undefined;
    return {
      input: {
        y: y, m: m, d: d, h: h, min: min, unknownTime: unknown,
        cityId: city.id, utcOffsetMin: city.utc, longitude: city.lon,
        useTST: useTST, dst: false,
        gender: getChipsGender($('#compatGenderChips'))
      }
    };
  }

  function saveCompatPartner(inp) {
    if (!inp) return;
    LS.set(COMPAT_PARTNER_KEY, JSON.stringify({
      y: inp.y, m: inp.m, d: inp.d,
      h: inp.unknownTime ? 12 : inp.h,
      min: inp.unknownTime ? 0 : inp.min,
      unknownTime: !!inp.unknownTime,
      gender: normGender(inp.gender)
    }));
  }

  function loadCompatPartner() {
    var raw = LS.get(COMPAT_PARTNER_KEY, '');
    if (!raw) return null;
    try {
      var p = JSON.parse(raw);
      var y = Number(p.y), m = Number(p.m), d = Number(p.d);
      if (!y || !m || !d || y < MIN_BIRTH_YEAR || y > MAX_BIRTH_YEAR) return null;
      if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null;
      var unknown = !!p.unknownTime;
      var h = unknown ? 12 : Number(p.h);
      var min = unknown ? 0 : Number(p.min);
      if (!unknown && (isNaN(h) || isNaN(min) || h < 0 || h > 23 || min < 0 || min > 59)) return null;
      var own = state.input || { cityId: 'seoul', useTST: true };
      var city = cityById(own.cityId || 'seoul');
      return {
        y: y, m: m, d: d, h: h, min: min, unknownTime: unknown,
        cityId: city.id, utcOffsetMin: city.utc, longitude: city.lon,
        useTST: own.useTST !== false && city.lon !== null && city.lon !== undefined,
        dst: false,
        gender: normGender(p.gender)
      };
    } catch (e) { return null; }
  }

  function fillCompatForm(inp) {
    buildCompatDateSelects({ y: String(inp.y), m: pad2(inp.m), d: pad2(inp.d) });
    var cu = $('#compatTimeUnknown');
    if (cu) cu.checked = !!inp.unknownTime;
    var ct = $('#compatTime');
    if (ct && !inp.unknownTime) ct.value = pad2(inp.h) + ':' + pad2(inp.min);
    setChipsGender($('#compatGenderChips'), inp.gender);
    updateCompatTimeRow();
  }

  function setCompatPartner(inp) {
    state.compatPartner = inp;
    state.compat = COMPAT.compute(state.chart, E.calc(inp));
  }

  function onCompatSubmit(e) {
    e.preventDefault();
    var errEl = $('#compatError');
    if (!state.chart) { errEl.textContent = t('compatErrOwn'); return; }
    var res = readCompatForm();
    if (res.error) { errEl.textContent = res.error; return; }
    errEl.textContent = '';
    setCompatPartner(res.input);
    saveCompatPartner(res.input);
    renderCompatResult();
    var target = $('#compatResult');
    if (target && target.scrollIntoView) { try { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (err) { } }
  }

  function renderCompat() {
    updateCompatMe();
    if (state.chart && state.compatPartner) {
      state.compat = COMPAT.compute(state.chart, E.calc(state.compatPartner));
      renderCompatResult();
    }
  }

  function restoreCompat() {
    if (!state.chart) return false;
    var p = loadCompatPartner();
    if (!p) return false;
    fillCompatForm(p);
    setCompatPartner(p);
    renderCompatResult();
    return true;
  }

  function compatPersonChip(p) {
    var color = elemColor(p.element);
    return '<span class="compat-person" style="--el-color:' + color + '">' +
      '<span class="compat-person-hanja" aria-hidden="true">' + esc(p.stemHanja || '') + '</span>' +
      '<span class="compat-person-body"><b>' + esc(compatPick(p.title)) + '</b><small>' + esc(compatPick(p.nick) + ' · ' + compatPick(p.elementName)) + '</small></span>' +
      '</span>';
  }

  function compatLockedHTML(r) {
    var preview = r.report.map(function (sec) {
      return '<li class="compat-lock-row">' +
        '<span class="compat-lock-no">' + esc(sec.no) + '</span>' +
        '<span class="compat-lock-title">' + esc(compatPick(sec.title)) + '</span>' +
        '<span class="compat-lock-line" aria-hidden="true"></span>' +
        '</li>';
    }).join('');

    var html = '<div class="compat-locked" id="compatLocked">' +
      '<div class="compat-locked-head"><span class="compat-locked-badge" aria-hidden="true">🔒</span><h3>' + esc(t('compatLockedTitle')) + '</h3></div>' +
      '<p class="compat-locked-desc">' + esc(t('compatLockedDesc')) + '</p>' +
      '<ul class="compat-lock-list" aria-label="' + esc(t('compatLockedTitle')) + '">' + preview + '</ul>';

    if (state.lang === 'ko') {
      html += '<div class="compat-ko-buy">' +
        '<div class="compat-ko-price"><span class="compat-ko-price-label">' + esc(t('compatKoProduct')) + '</span><b>' + esc(t('compatKoPrice')) + '</b></div>' +
        '<button class="btn btn-gold btn-block" type="button" id="compatKoApplyBtn">' + esc(t('compatKoApplyBtn')) + '</button>' +
        '<button class="btn btn-ghost btn-block" type="button" id="compatKoCopyBtn">' + esc(t('compatKoCopyBtn')) + '</button>' +
        '<a class="btn btn-ghost btn-block ko-kakao" id="compatKoKakaoBtn" href="' + esc(KO_KAKAO_URL) + '" target="_blank" rel="noopener">' + esc(t('compatKoKakaoBtn')) + '</a>' +
        '<ul class="ko-notes">' +
          '<li>' + esc(t('compatKoNoteFee')) + '</li>' +
          '<li>' + esc(t('compatKoNoteAi')) + '</li>' +
        '</ul>' +
        '<button class="link-btn center compat-key-link" type="button" id="compatHaveKeyBtn">' + esc(t('compatHaveKey')) + '</button>' +
        '</div>';
    } else {
      html += '<div class="compat-en-buy">' +
        '<button class="btn btn-gold btn-block" type="button" id="compatGumroadBtn">' + esc(t('compatUnlockBtn')) + '</button>' +
        '<p class="fine center">' + esc(t('compatUnlockNote')) + '</p>' +
        '<button class="link-btn center compat-key-link" type="button" id="compatHaveKeyBtn">' + esc(t('compatHaveKey')) + '</button>' +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function compatUnlockedHTML(r) {
    var html = '<div class="compat-report" id="compatReport">' +
      '<div class="unlocked-head"><span class="chip chip-unlocked">' + esc(t('unlocked')) + '</span></div>';
    if (state.compatWelcome) {
      html += '<div class="unlock-welcome"><span class="unlock-welcome-icon" aria-hidden="true">✓</span><span>' + esc(t('compatWelcome')) + '</span></div>';
    }
    r.report.forEach(function (sec) {
      html += '<section class="compat-sec"><div class="compat-sec-head"><span class="compat-sec-no">' + esc(sec.no) + '</span><h4>' + esc(compatPick(sec.title)) + '</h4></div>';
      sec.blocks.forEach(function (b) {
        if (b.h) html += '<h5 class="compat-sec-sub">' + esc(compatPick(b.h)) + '</h5>';
        if (b.p) html += '<p class="compat-sec-p">' + esc(compatPick(b.p)) + '</p>';
        if (b.list) html += '<ul class="compat-sec-list">' + b.list.map(function (x) { return '<li>' + esc(compatPick(x)) + '</li>'; }).join('') + '</ul>';
      });
      html += '</section>';
    });
    html += '<p class="fine compat-disclaimer">' + esc(t('compatDisclaimer')) + '</p>';
    html += '</div>';
    return html;
  }

  function renderCompatResult() {
    var host = $('#compatResult');
    if (!host || !state.compat) return;
    var r = state.compat;
    host.classList.remove('hidden');
    var html = '<div class="compat-hero">' +
      '<div class="compat-score-ring" style="--score:' + r.score + '">' +
        '<span class="compat-score-num">' + r.score + '<small>%</small></span>' +
        '<span class="compat-score-label">' + esc(t('compatScoreLabel')) + '</span>' +
      '</div>' +
      '<div class="compat-hero-text">' +
        '<span class="compat-band">' + esc(compatPick(r.band)) + '</span>' +
        '<h3 class="compat-keyword">' + esc(compatPick(r.keyword)) + '</h3>' +
        '<p class="compat-tagline">' + esc(compatPick(r.tagline)) + '</p>' +
      '</div>' +
      '</div>' +
      '<div class="compat-duo">' + compatPersonChip(r.a) + '<span class="compat-heart" aria-hidden="true">💕</span>' + compatPersonChip(r.b) + '</div>' +
      '<p class="compat-summary">' + esc(compatPick(r.summary)) + '</p>' +
      '<div class="compat-highlight">' +
        '<span class="compat-highlight-tag">' + esc(compatPick(r.highlight.tag)) + '</span>' +
        '<p>' + esc(compatPick(r.highlight.text)) + '</p>' +
      '</div>' +
      '<div class="compat-actions">' +
        '<button class="btn btn-ghost btn-block" type="button" id="compatShareBtn">' + esc(t('compatShareBtn')) + '</button>' +
      '</div>';

    if (state.compatUnlocked) html += compatUnlockedHTML(r);
    else html += compatLockedHTML(r);

    host.innerHTML = html;
  }

  function compatShareUrl() {
    var base = (CFG.siteUrl || '').replace(/\/+$/, '');
    if (base) return base + '/';
    return location.href.split('#')[0].split('?')[0];
  }

  function copyCompatShare() {
    if (!state.compat) return;
    var text = COMPAT.shareText(state.compat, state.lang, compatShareUrl());
    copyPlainText(text, function () { showToast(t('compatShareToast')); });
  }

  function koBirthLine(inp, ch) {
    var city = cityById(inp.cityId || 'seoul');
    var birth = inp.y + '년 ' + inp.m + '월 ' + inp.d + '일' + (inp.unknownTime ? ' (시각 모름)' : ' ' + pad2(inp.h) + ':' + pad2(inp.min));
    var s = C.stems[ch.dayMaster];
    var tst = (!inp.unknownTime && ch.resolved && ch.resolved.tstApplied) ? ' (진태양시 보정 ' + ch.resolved.effectiveTime + ')' : '';
    return birth + ' · ' + genderLabel(inp.gender, 'ko') + ' · ' + L(city.name) + ' · 일간 ' + s.title.ko + '(' + s.name.ko + ')' + tst;
  }

  function buildCompatKoText() {
    var r = state.compat;
    if (!r || !state.input || !state.compatPartner) return '';
    var chB = E.calc(state.compatPartner);
    var lines = ['[인생스포 커플 궁합 신청 문의]'];
    lines.push('· 상품: 커플 궁합 리포트 — 14,900원');
    lines.push('· 본인: ' + koBirthLine(state.input, state.chart));
    lines.push('· 상대: ' + koBirthLine(state.compatPartner, chB));
    lines.push('· 일간 케미: ' + r.a.title.ko + ' × ' + r.b.title.ko + ' — ' + r.score + '% · ' + r.keyword.ko);
    lines.push('· 일지: ' + r.a.branchHanja + '(' + r.a.animal.ko + ') × ' + r.b.branchHanja + '(' + r.b.animal.ko + ')');
    lines.push('— 이 내용으로 신청할게요.');
    return lines.join('\n');
  }

  function copyCompatKoInfo() {
    var text = buildCompatKoText();
    if (!text) return;
    copyPlainText(text, function () { showToast(t('compatKoCopiedToast')); });
  }

  function applyCompatKo() {
    var text = buildCompatKoText();
    if (!text) return;
    copyPlainText(text, function () { showToast(t('compatKoAppliedToast')); });
    window.open(KO_KAKAO_URL, '_blank', 'noopener');
  }

  function openCompatGumroad() {
    var url = CFG.gumroad && CFG.gumroad.compat;
    if (url) window.open(url, '_blank', 'noopener');
  }

  // ─────────────────────────────────────────────────────────────
  //  Modals & license key
  // ─────────────────────────────────────────────────────────────
  function openModal(id) {
    var m = document.getElementById(id);
    if (!m) return;
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    if (id === 'keyModal') {
      var demo = (CFG.workerVerifyUrl || !CFG.demoKey) ? null : CFG.demoKey;
      $('#keyDemoNote').hidden = !demo;
      if (demo) $('#demoKeyLabel').textContent = demo;
      $('#keyMsg').textContent = '';
      $('#keyMsg').className = 'modal-msg';
      setTimeout(function () { $('#licenseInput').focus(); }, 60);
    }
    if (id === 'demoModal') {
      var dk2 = $('#demoKeyLabel2');
      if (dk2) dk2.textContent = CFG.demoKey || '';
    }
  }
  function closeModal(id) {
    var m = document.getElementById(id);
    if (!m) return;
    m.hidden = true;
    if ($$('.modal:not([hidden])').length === 0) document.body.style.overflow = '';
  }
  function setKeyMsg(msg, kind) {
    var el = $('#keyMsg');
    el.textContent = msg;
    el.className = 'modal-msg' + (kind === true || kind === 'ok' ? ' ok' : (kind === 'hint' ? ' hint' : ''));
  }

  function unlockSuccess(opts) {
    opts = opts || {};
    state.unlocked = true;
    state.unlockWelcome = true;
    LS.set('insaengspo_unlocked', '1');
    closeModal('keyModal');
    if (state.chart) render2027();
    showToast(opts.auto ? t('autoKeyOkToast') : t('modalKeyOk'));
  }

  function unlockCompat(opts) {
    opts = opts || {};
    state.compatUnlocked = true;
    state.compatWelcome = true;
    LS.set(COMPAT_UNLOCKED_KEY, '1');
    closeModal('keyModal');
    if (state.compat) renderCompatResult();
    showToast(opts.auto ? t('compatAutoKeyOkToast') : t('compatKeyOkToast'));
  }

  // Route a verified key by the product tier the Worker reports.
  function applyVerifiedTier(tier, opts) {
    opts = opts || {};
    if (tier === 'compat') {
      unlockCompat(opts);
      return true;
    }
    // A 2027 forecast/bundle (or demo) key entered in the compatibility box:
    // unlock the 2027 guide too, but keep the modal open with a hint.
    if (opts.fromManual && state.keyTarget === 'compat' && tier !== 'demo') {
      state.unlocked = true;
      state.unlockWelcome = true;
      LS.set('insaengspo_unlocked', '1');
      if (state.chart) render2027();
      setKeyMsg(t('modalKeyErrWrongProduct'), 'hint');
      return false;
    }
    unlockSuccess(opts);
    return true;
  }

  function updateKeyModalTexts() {
    var isCompat = state.keyTarget === 'compat';
    var titleEl = $('#keyModalTitle');
    if (titleEl) titleEl.textContent = t(isCompat ? 'modalCompatTitle' : 'modalKeyTitle');
    var steps = $$('#keyModal .key-steps li');
    if (steps.length >= 2) {
      steps[0].textContent = t(isCompat ? 'modalCompatStep1' : 'modalKeyStep1');
      steps[1].textContent = t(isCompat ? 'modalCompatStep2' : 'modalKeyStep2');
    }
  }

  function openKeyModal(target) {
    state.keyTarget = target === 'compat' ? 'compat' : '2027';
    updateKeyModalTexts();
    openModal('keyModal');
  }

  // Shared Cloudflare Worker verification. Resolves to
  // { ok: true, tier } or { ok: false, reason: 'invalid' | 'refunded' | 'network' }
  async function verifyKeyWithWorker(key) {
    var url = CFG.workerVerifyUrl;
    if (!url) {
      if (CFG.demoKey && String(CFG.demoKey).toUpperCase() === String(key).toUpperCase()) {
        return { ok: true, tier: 'demo' };
      }
      return { ok: false, reason: 'invalid' };
    }
    try {
      var res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ license_key: key })
      });
      var data = await res.json();
      if (data && data.success && !data.refunded && !data.chargebacked) {
        return { ok: true, tier: data.tier || '' };
      }
      if (data && (data.refunded || data.chargebacked)) {
        return { ok: false, reason: 'refunded' };
      }
      return { ok: false, reason: 'invalid' };
    } catch (e) {
      return { ok: false, reason: 'network' };
    }
  }

  async function verifyLicense() {
    var input = $('#licenseInput');
    var key = (input.value || '').trim();
    if (!key) { setKeyMsg(t('modalKeyErrEmpty')); return; }
    var btn = $('#verifyBtn');
    btn.disabled = true;
    setKeyMsg('');
    var res = await verifyKeyWithWorker(key);
    btn.disabled = false;
    if (res.ok) {
      applyVerifiedTier(res.tier, { auto: false, fromManual: true, tier: res.tier });
    } else if (res.reason === 'refunded') {
      setKeyMsg(t('modalKeyErrRefunded'));
    } else if (res.reason === 'network') {
      setKeyMsg(t('modalKeyErrNetwork'));
    } else {
      setKeyMsg(t('modalKeyErrInvalid'));
    }
  }

  // One-tap Paste (navigator.clipboard.readText). If the browser blocks
  // clipboard access, quietly focus the box and show a calm hint instead.
  async function pasteLicenseKey() {
    var input = $('#licenseInput');
    if (!input) return;
    if (!navigator.clipboard || !navigator.clipboard.readText) {
      input.focus();
      setKeyMsg(t('modalKeyPasteDenied'), 'hint');
      return;
    }
    try {
      var text = String(await navigator.clipboard.readText()).trim();
      if (!text) {
        input.focus();
        setKeyMsg(t('modalKeyPasteEmpty'), 'hint');
        return;
      }
      var m = text.match(/[?&#]key=([^&\s#]+)/);
      if (m) { try { text = decodeURIComponent(m[1]); } catch (e) { /* keep raw */ } }
      input.value = text;
      input.focus();
      setKeyMsg('');
    } catch (e) {
      input.focus();
      setKeyMsg(t('modalKeyPasteDenied'), 'hint');
    }
  }

  // ?key=... / #key=... — grabbed once at load and stripped from the address
  // bar before anything else, so the key never lingers in shares or captures.
  // ?unlock=1 (used by the Gumroad receipt link) auto-opens the key box.
  // ?unlock=compat opens the key box for the Couple Compatibility report.
  var URL_FLAGS = { autoUnlock: false, autoUnlockTarget: '2027' };
  function captureUrlKey() {
    var key = '';
    try {
      if (location.search && (location.search.indexOf('key=') >= 0 || location.search.indexOf('unlock') >= 0)) {
        var sp = new URLSearchParams(location.search);
        var touched = false;
        if (sp.has('key')) {
          key = (sp.get('key') || '').trim();
          sp.delete('key');
          touched = true;
        }
        if (sp.has('unlock')) {
          URL_FLAGS.autoUnlock = true;
          URL_FLAGS.autoUnlockTarget = (sp.get('unlock') === 'compat') ? 'compat' : '2027';
          sp.delete('unlock');
          touched = true;
        }
        if (touched) {
          var q = sp.toString();
          history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + (location.hash || ''));
        }
      }
      var h = location.hash || '';
      if (h.indexOf('key=') >= 0) {
        if (h.indexOf('#key=') === 0) {
          key = key || decodeURIComponent(h.slice(5).split('&')[0] || '').trim();
          history.replaceState(null, '', location.pathname + location.search);
        } else if (h.indexOf('#/r/') === 0 && h.indexOf('?') > 0) {
          var hq = new URLSearchParams(h.slice(h.indexOf('?') + 1));
          if (hq.has('key')) {
            key = key || (hq.get('key') || '').trim();
            hq.delete('key');
            var rest = hq.toString();
            history.replaceState(null, '', location.pathname + location.search + h.slice(0, h.indexOf('?')) + (rest ? '?' + rest : ''));
          }
        }
      }
    } catch (e) { /* history / URL API unavailable */ }
    return key;
  }

  async function autoVerifyUrlKey(key) {
    var res = await verifyKeyWithWorker(key);
    if (res.ok) {
      if (res.tier === 'compat') unlockCompat({ auto: true });
      else unlockSuccess({ auto: true, tier: res.tier });
      return;
    }
    state.keyTarget = URL_FLAGS.autoUnlockTarget === 'compat' ? 'compat' : '2027';
    updateKeyModalTexts();
    openModal('keyModal');
    var inp = $('#licenseInput');
    if (inp) inp.value = key;
    if (res.reason === 'refunded') setKeyMsg(t('modalKeyErrRefunded'));
    else if (res.reason === 'network') setKeyMsg(t('modalKeyErrNetwork'));
    else setKeyMsg(t('modalKeyUrlErrInvalid'));
  }

  // ─────────────────────────────────────────────────────────────
  //  Events & init
  // ─────────────────────────────────────────────────────────────
  function bind() {
    $('#birthForm').addEventListener('submit', onSubmit);
    $('#birthYear').addEventListener('change', function () { refreshDaySelect(); });
    $('#birthMonth').addEventListener('change', function () { refreshDaySelect(); });
    $('#birthDay').addEventListener('change', function () { refreshDateSelectStyle(); syncBirthDate(); });
    $('#timeUnknown').addEventListener('change', updateDstRow);
    $('#birthPlace').addEventListener('change', updateDstRow);

    $('#langToggle').addEventListener('click', function () {
      setLang(state.lang === 'en' ? 'ko' : 'en');
    });

    $('#hanjaToggle').addEventListener('change', function () {
      state.showHanja = this.checked;
      LS.set('insaengspo_hanja', state.showHanja ? '1' : '0');
      if (state.chart) {
        renderPillars(); renderDayMaster(); render2027(); renderDaewoon(); renderShare();
      }
    });

    $('#editBtn').addEventListener('click', goToAnotherChart);
    var checkAnotherBtn = $('#checkAnotherBtn');
    if (checkAnotherBtn) checkAnotherBtn.addEventListener('click', goToAnotherChart);
    var clearFormBtn = $('#clearFormBtn');
    if (clearFormBtn) clearFormBtn.addEventListener('click', clearBirthForm);
    var recentViewBtn = $('#recentViewBtn');
    if (recentViewBtn) recentViewBtn.addEventListener('click', openRecentChart);
    var recentDeleteBtn = $('#recentDeleteBtn');
    if (recentDeleteBtn) recentDeleteBtn.addEventListener('click', clearSavedRecord);
    $('#brandLink').addEventListener('click', function (e) {
      e.preventDefault();
      if (state.chart) showHome(); else window.scrollTo(0, 0);
    });

    $('#unlockBtn').addEventListener('click', function () {
      if (state.lang === 'ko') { koApply('full'); return; }
      openKeyModal('2027');
    });
    $('#haveKeyBtn').addEventListener('click', function () { openKeyModal('2027'); });
    $('#shopKeyBtn').addEventListener('click', function () { openKeyModal('2027'); });

    // Couple Compatibility (v1.7.0)
    var homeCompat = $('#homeCompatBtn');
    if (homeCompat) homeCompat.addEventListener('click', function () {
      if (state.chart) {
        showResult();
        setTimeout(function () {
          var el = document.getElementById('compatSection');
          if (el && el.scrollIntoView) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (err) { } }
        }, 80);
      } else {
        showToast(t('homeQuickHint'));
        var bf = $('#birthForm');
        if (bf && bf.scrollIntoView) { try { bf.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (err) { } }
      }
    });
    var cForm = $('#compatForm');
    if (cForm) cForm.addEventListener('submit', onCompatSubmit);
    var cY = $('#compatYear'), cM = $('#compatMonth'), cD = $('#compatDay');
    if (cY) cY.addEventListener('change', function () { refreshCompatDaySelect(); });
    if (cM) cM.addEventListener('change', function () { refreshCompatDaySelect(); });
    if (cD) cD.addEventListener('change', function () {
      ['#compatYear', '#compatMonth', '#compatDay'].forEach(function (sel) {
        var el = $(sel); if (el) el.classList.toggle('is-placeholder', !el.value);
      });
    });
    var cU = $('#compatTimeUnknown');
    if (cU) cU.addEventListener('change', updateCompatTimeRow);
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      var gchip = e.target.closest('.gender-chip');
      if (gchip) {
        var gval = normGender(gchip.getAttribute('data-gender'));
        if (gchip.closest('#genderChips')) { setChipsGender($('#genderChips'), gval); return; }
        if (gchip.closest('#compatGenderChips')) { setChipsGender($('#compatGenderChips'), gval); return; }
        if (gchip.closest('#compatOwnGenderChips')) { setOwnGender(gval); return; }
      }
      if (e.target.closest('#compatShareBtn')) { copyCompatShare(); return; }
      if (e.target.closest('#compatKoCopyBtn')) { copyCompatKoInfo(); return; }
      if (e.target.closest('#compatKoApplyBtn')) { applyCompatKo(); return; }
      if (e.target.closest('#compatHaveKeyBtn')) { openKeyModal('compat'); return; }
      if (e.target.closest('#compatGumroadBtn')) { openCompatGumroad(); return; }
    });
    $('#verifyBtn').addEventListener('click', verifyLicense);
    $('#pasteKeyBtn').addEventListener('click', pasteLicenseKey);
    $('#licenseInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); verifyLicense(); }
    });
    $('#fillDemoKey').addEventListener('click', function () {
      $('#licenseInput').value = CFG.demoKey || '';
      $('#licenseInput').focus();
    });
    $('#demoUseBtn').addEventListener('click', function () {
      closeModal('demoModal');
      openModal('keyModal');
      $('#licenseInput').value = CFG.demoKey || '';
    });

    $('#products').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-product]');
      if (btn) checkout(btn.getAttribute('data-product'));
    });

    // Korean direct-sales shop (re-rendered on language switch → delegated)
    var koHost = $('#koShop');
    if (koHost) {
      koHost.addEventListener('click', function (e) {
        if (!e.target || !e.target.closest) return;
        var applyBtn = e.target.closest('[data-ko-apply]');
        if (applyBtn) { koApply(applyBtn.getAttribute('data-ko-apply')); return; }
        if (e.target.closest('#koCopyInfoBtn')) { koCopyInfo(); return; }
      });
    }

    $('#downloadBtn').addEventListener('click', downloadCard);
    $('#copyLinkBtn').addEventListener('click', copyLink);
    $('#shareBtn').addEventListener('click', nativeShare);

    // Custom Saju Art 3-Pack gallery (delegated: two gallery hosts share one state)
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      var setBtn = e.target.closest('[data-art-set]');
      if (setBtn) { setArtSet(Number(setBtn.getAttribute('data-art-set'))); return; }
      var styleBtn = e.target.closest('[data-art-style]');
      if (styleBtn) { setArtStyle(styleBtn.getAttribute('data-art-style')); return; }
      var fmtBtn = e.target.closest('[data-art-format]');
      if (fmtBtn) { setArtFormat(fmtBtn.getAttribute('data-art-format')); return; }
      var openBtn = e.target.closest('[data-art-open]');
      if (openBtn) { openLightbox(Number(openBtn.getAttribute('data-art-open'))); return; }
      var orderBtn = e.target.closest('[data-art-order]');
      if (orderBtn) { orderArt(); return; }
    });
    $('#lightboxPrev').addEventListener('click', function () { stepLightbox(-1); });
    $('#lightboxNext').addEventListener('click', function () { stepLightbox(1); });
    $('#artCopyBtn').addEventListener('click', copyArtOrder);

    $$('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () { closeModal(el.getAttribute('data-close')); });
    });
    document.addEventListener('keydown', function (e) {
      var lb = document.getElementById('artLightbox');
      if (lb && !lb.hidden) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); return; }
        if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); return; }
      }
      if (e.key === 'Escape') {
        $$('.modal:not([hidden])').forEach(function (m) { closeModal(m.id); });
      }
    });
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* offline shell optional */ });
    });
  }

  function init() {
    $('#hanjaToggle').checked = state.showHanja;
    var urlKey = captureUrlKey();
    applyLanguage();
    bind();
    registerSW();
    var restored = restoreHash();
    // v1.8.1 — clean entry (root / index.html / PWA relaunch) always lands on the
    // empty home. Only a checkout-return link (?key= or ?unlock=) auto-restores the
    // last chart, so a buyer never has to re-enter their birthday.
    var checkoutReturn = !!(urlKey || URL_FLAGS.autoUnlock);
    if (!restored && checkoutReturn) restored = restoreLastInput();
    if (!restored) {
      // Show home view by default
      $('#viewResult').classList.add('hidden');
      $('#viewHome').classList.remove('hidden');
      renderRecent();
    } else {
      // returning visitor with a saved partner birthday → re-render the pair
      restoreCompat();
    }
    if (urlKey) autoVerifyUrlKey(urlKey);
    else if (URL_FLAGS.autoUnlock) {
      var tgt = URL_FLAGS.autoUnlockTarget === 'compat' ? 'compat' : '2027';
      if (tgt === 'compat' ? !state.compatUnlocked : !state.unlocked) openKeyModal(tgt);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
