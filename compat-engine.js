/*!
 * compat-engine.js — Insaengspo Couple Compatibility engine (v1.7.0)
 * ---------------------------------------------------------------
 * Deterministic (never random) chemistry read built from two SajuEngine charts:
 * Day Master (일간) + Day Branch (일지) relations and Five Element balance.
 *
 *   window.CompatEngine.compute(chartA, chartB)  →  result object
 *   Result is language-neutral: every text field is { en, ko }.
 *
 * Scoring ranges 60–98% from classic stem/branch relations:
 *   stem  : combine (천간합) · clash (천간충) · generate · same · control
 *   branch: six-harmony (육합) · trine (삼합) · clash (충) · harm (해) · same
 *   element: mutual fill of missing/low elements + distribution similarity
 */
(function (global) {
  'use strict';

  var E = global.SajuEngine;
  var C = global.INSAENGSPO_CONTENT;

  var SCORE_MIN = 60;
  var SCORE_MAX = 98;
  var ELEMENTS = ['wood', 'fire', 'earth', 'metal', 'water'];
  // Control cycle (상극) — the engine keeps ELEM_KE private, so mirror it here.
  var ELEM_KE = { wood: 'earth', fire: 'metal', earth: 'water', metal: 'wood', water: 'fire' };

  // ── Classic tables ────────────────────────────────────────────────
  // 천간합 (5 pairs): index difference 5
  var STEM_COMBINE = {
    '0-5': {
      name: { en: 'Jia–Ji Earth bond', ko: '甲己合' },
      line: {
        en: 'Your Day Masters form 甲己合 — the tall tree and its soil. One gives direction, the other gives ground; together you turn plans into something that lasts.',
        ko: '甲己合 — 큰 나무와 부드러운 흙의 만남. 한 사람은 방향을, 다른 사람은 뿌리 내릴 자리를 줍니다. 함께면 계획이 오래가는 현실이 돼요.'
      },
      short: { en: 'the tree and its soil', ko: '큰 나무와 흙' }
    },
    '1-6': {
      name: { en: 'Yi–Geng Metal bond', ko: '乙庚合' },
      line: {
        en: 'Your Day Masters form 乙庚合 — the ivy and the blade. One softens, the other gives shape; you polish each other without meaning to.',
        ko: '乙庚合 — 덩굴과 칼날의 만남. 한 사람이 부드럽게 감싸고, 다른 사람이 모양을 잡아 줍니다. 서로를 자연스럽게 다듬는 조합이에요.'
      },
      short: { en: 'the ivy and the blade', ko: '덩굴과 칼날' }
    },
    '2-7': {
      name: { en: 'Bing–Xin bond', ko: '丙辛合' },
      line: {
        en: 'Your Day Masters form 丙辛合 — the sun and the jewel. One lights you up, the other gives that light a beautiful shape.',
        ko: '丙辛合 — 태양과 보석의 만남. 한 사람이 빛을 비추고, 다른 사람이 그 빛을 아름다운 형태로 담아냅니다.'
      },
      short: { en: 'the sun and the jewel', ko: '태양과 보석' }
    },
    '3-8': {
      name: { en: 'Ding–Ren bond', ko: '丁壬合' },
      line: {
        en: 'Your Day Masters form 丁壬合 — the lantern and the river. One warms, the other carries; you find each other again and again.',
        ko: '丁壬合 — 등불과 강물의 만남. 한 사람이 온기를, 다른 사람이 흐름을 줍니다. 몇 번이고 다시 서로에게 닿는 인연이에요.'
      },
      short: { en: 'the lantern and the river', ko: '등불과 강물' }
    },
    '4-9': {
      name: { en: 'Wu–Gui bond', ko: '戊癸合' },
      line: {
        en: 'Your Day Masters form 戊癸合 — the mountain and the rain. One holds steady, the other nourishes; you make each other feel safe and alive at once.',
        ko: '戊癸合 — 산과 단비의 만남. 한 사람이 든든히 버티고, 다른 사람이 싱그럽게 적십니다. 안정과 설렘을 동시에 주는 조합이에요.'
      },
      short: { en: 'the mountain and the rain', ko: '산과 단비' }
    }
  };

  // 천간충 (4 pairs): index difference 6
  var STEM_CLASH = {
    '0-6': { name: { en: 'Jia–Geng clash', ko: '甲庚衝' }, short: { en: 'a tall tree facing an axe', ko: '큰 나무와 도끼' } },
    '1-7': { name: { en: 'Yi–Xin clash', ko: '乙辛衝' }, short: { en: 'a soft vine facing shears', ko: '덩굴과 가위' } },
    '2-8': { name: { en: 'Bing–Ren clash', ko: '丙壬衝' }, short: { en: 'the sun meeting the ocean', ko: '태양과 바다' } },
    '3-9': { name: { en: 'Ding–Gui clash', ko: '丁癸衝' }, short: { en: 'a lantern in the rain', ko: '빗속의 등불' } }
  };

  // 지지 육합 (6 pairs): (a + b) % 12 === 1
  var BRANCH_HARMONY6 = {
    '0-1': { name: { en: 'Zi–Chou harmony', ko: '子丑 육합' }, line: { en: 'Rat and Ox — quiet comfort and steady teamwork; you feel like home to each other.', ko: '쥐와 소 — 말수는 적어도 손발이 척척 맞는 편안함. 오래된 집 같은 안정감이 있어요.' } },
    '2-11': { name: { en: 'Yin–Hai harmony', ko: '寅亥 육합' }, line: { en: 'Tiger and Pig — bold dreams meet generous support; one dares, the other provides.', ko: '호랑이와 돼지 — 과감한 꿈을 너그럽게 받쳐 주는 사이. 한 사람이 내딛으면 다른 사람이 채워요.' } },
    '3-10': { name: { en: 'Mao–Xu harmony', ko: '卯戌 육합' }, line: { en: 'Rabbit and Dog — soft hearts with loyal hands; tender and dependable.', ko: '토끼와 개 — 다정한 마음과 변함없는 의리. 부드럽고 믿음직한 사이예요.' } },
    '4-9': { name: { en: 'Chen–You harmony', ko: '辰酉 육합' }, line: { en: 'Dragon and Rooster — big ambition meets fine precision; you make each other sharper.', ko: '용과 닭 — 큰 뜻과 섬세함이 만나 서로를 더 반짝이게 해요.' } },
    '5-8': { name: { en: 'Si–Shen harmony', ko: '巳申 육합' }, line: { en: 'Snake and Monkey — wit meets spark; a conversation that never gets boring.', ko: '뱀과 원숭이 — 두뇌와 재치가 만나 지루할 틈이 없는 사이예요.' } },
    '6-7': { name: { en: 'Wu–Wei harmony', ko: '午未 육합' }, line: { en: 'Horse and Goat — warmth, sunny days and easy laughter; comfort comes naturally.', ko: '말과 양 — 따뜻한 햇살 같은 웃음이 끊이지 않아요. 함께 있으면 마음이 풀립니다.' } }
  };

  // 지지 삼합 (4 trines)
  var BRANCH_TRINES = [
    { key: 'water', members: [8, 0, 4], name: { en: 'Shen–Zi–Chen water trine', ko: '申子辰 삼합' }, line: { en: 'You move like the same tide — adaptable, intuitive and hard to rattle.', ko: '같은 물결을 타는 사이 — 유연하고 직관적이며, 쉽게 흔들리지 않아요.' } },
    { key: 'wood', members: [11, 3, 7], name: { en: 'Hai–Mao–Wei wood trine', ko: '亥卯未 삼합' }, line: { en: 'You grow in the same direction — patient, kind and quietly ambitious together.', ko: '같은 방향으로 자라는 사이 — 함께라면 꾸준하고 다정하며 은근히 야심이 생겨요.' } },
    { key: 'fire', members: [2, 6, 10], name: { en: 'Yin–Wu–Xu fire trine', ko: '寅午戌 삼합' }, line: { en: 'You spark each other — warm, expressive and quick to laugh out loud.', ko: '서로에게 불을 붙이는 사이 — 따뜻하고 표현이 많으며 웃음이 빠릅니다.' } },
    { key: 'metal', members: [5, 9, 1], name: { en: 'Si–You–Chou metal trine', ko: '巳酉丑 삼합' }, line: { en: 'You sharpen each other — clear standards, mutual respect and real loyalty.', ko: '서로를 벼리는 사이 — 분명한 기준, 서로에 대한 존중과 진한 의리가 있어요.' } }
  ];

  // 지지충 (6 pairs): (a - b) % 12 === 6
  var BRANCH_CLASH = {
    '0-6': { name: { en: 'Zi–Wu clash', ko: '子午 충' }, line: { en: 'Rat and Horse — opposite rhythms that magnetize each other. Friction is real, but so is the charge.', ko: '쥐와 말 — 정반대의 리듬이 서로를 끌어당겨요. 부딪힘은 있지만, 그만큼 강하게 당기는 사이예요.' } },
    '1-7': { name: { en: 'Chou–Wei clash', ko: '丑未 충' }, line: { en: 'Ox and Goat — two strong wills that both refuse to bend first. Learn the art of the small compromise.', ko: '소와 양 — 둘 다 고집이 세어 먼저 굽히지 않아요. 작은 타협의 기술을 배우면 오래갑니다.' } },
    '2-8': { name: { en: 'Yin–Shen clash', ko: '寅申 충' }, line: { en: 'Tiger and Monkey — fast minds that spark against each other. Exciting, never dull, needs a pause button.', ko: '호랑이와 원숭이 — 빠른 두뇌가 부딪히며 불꽃이 튀어요. 신나지만, 잠깐 멈추는 법이 필요해요.' } },
    '3-9': { name: { en: 'Mao–You clash', ko: '卯酉 충' }, line: { en: 'Rabbit and Rooster — one wants gentleness, one wants precision. Your differences can complement beautifully.', ko: '토끼와 닭 — 한 사람은 다정함을, 다른 사람은 정확함을 원해요. 다름이 잘 맞물리면 훌륭한 짝이 돼요.' } },
    '4-10': { name: { en: 'Chen–Xu clash', ko: '辰戌 충' }, line: { en: 'Dragon and Dog — big plans meet blunt honesty. Say the hard thing kindly and you stay strong.', ko: '용과 개 — 큰 계획과 직설적인 솔직함이 만나요. 어려운 말은 다정하게 하면 관계가 단단해져요.' } },
    '5-11': { name: { en: 'Si–Hai clash', ko: '巳亥 충' }, line: { en: 'Snake and Pig — clever caution meets open-hearted ease. You stretch each other in the best way.', ko: '뱀과 돼지 — 영리한 조심성과 열린 마음이 만나요. 서로의 시야를 넓혀 주는 사이예요.' } }
  };

  // 지지해 (6 pairs): (a + b) % 12 === 7
  var BRANCH_HARM = {
    '0-7': { name: { en: 'Zi–Wei harm', ko: '子未 해' } },
    '1-6': { name: { en: 'Chou–Wu harm', ko: '丑午 해' } },
    '2-5': { name: { en: 'Yin–Si harm', ko: '寅巳 해' } },
    '3-4': { name: { en: 'Mao–Chen harm', ko: '卯辰 해' } },
    '8-11': { name: { en: 'Shen–Hai harm', ko: '申亥 해' } },
    '9-10': { name: { en: 'You–Xu harm', ko: '酉戌 해' } }
  };

  var ELEMENT_TRAITS = {
    wood: { en: 'growth, ideas and gentle persistence', ko: '성장·아이디어·꾸준한 밀고 나감' },
    fire: { en: 'warmth, expression and quick sparks', ko: '온기·표현력·빠른 불꽃' },
    earth: { en: 'steadiness, loyalty and keeping promises', ko: '안정·의리·약속 지키기' },
    metal: { en: 'clarity, standards and decisiveness', ko: '명확함·기준·결단' },
    water: { en: 'adaptability, intuition and deep listening', ko: '유연함·직관·깊은 경청' }
  };

  var ELEMENT_TIPS = {
    wood: { en: 'Add something green and growing — a weekend park walk, a plant on the desk, or a class you take together.', ko: '초록빛 자라나는 것 — 주말 공원 산책, 책상 위 식물, 둘이 함께 듣는 수업을 더해 보세요.' },
    fire: { en: 'Make room for warmth and visibility — a candlelit dinner, a sunset walk, or saying the compliment out loud.', ko: '따뜻함과 표현 — 촛불 저녁, 노을 산책, 그리고 칭찬은 꼭 소리 내어 말해 보세요.' },
    earth: { en: 'Build a small shared ritual — a home-cooked meal, a weekly plan meeting, a fixed date night.', ko: '작은 공동 의식 — 집밥 한 끼, 주간 계획 시간, 고정된 데이트의 밤을 만들어 보세요.' },
    metal: { en: 'Clear the noise — tidy the space, set one clear boundary, and decide instead of circling a topic.', ko: '군더더기 정리 — 공간을 치우고, 경계를 한 줄로 정하고, 맴돌지 말고 결정해 보세요.' },
    water: { en: 'Slow the pace — a bath, a river or sea walk, and one long phone-free conversation.', ko: '속도 줄이기 — 목욕, 강·바다 산책, 그리고 휴대폰 없이 나누는 긴 대화 한 번.' }
  };

  var STRENGTH_COUPLE = {
    strong: {
      en: 'a strong chart — they give generously and tend to carry the plan, so they need someone who notices when they are tired',
      ko: '기운이 강한 편 — 넉넉하게 베풀고 계획을 먼저 잡는 쪽이라, 지쳤을 때를 알아봐 주는 사람이 필요해요'
    },
    balanced: {
      en: 'a balanced chart — steady give-and-take and a knack for finding the middle ground',
      ko: '균형 잡힌 편 — 주고받음이 안정적이고 중간점을 빨리 찾아요'
    },
    gentle: {
      en: 'a gentle chart — sensitive and receptive; they bloom under encouragement and close up under pressure',
      ko: '기운이 여린 편 — 섬세하고 잘 받아들이며, 북돋아 줄 때 피어나고 압박에는 닫혀요'
    }
  };

  var MODE_COUPLE = {
    push: { en: 'commit, decide, and introduce each other to your people', ko: '관계를 확실히 정하고, 결정하고, 서로의 사람들에게 소개하기 좋아요' },
    act: { en: 'plan a trip, start a shared project, try something new together', ko: '여행을 계획하고, 함께 프로젝트를 시작하고, 새로운 걸 같이 해 보기 좋아요' },
    hold: { en: 'one of you needs recharging — keep plans light and rest together', ko: '한 사람에게 충전이 필요한 달 — 약속은 가볍게, 함께 쉬어 가요' }
  };

  var MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Day branch → 2027 Goat (未) relation key (same mapping as app.js)
  var BRANCH2027_KEY = { 0: 'zi', 1: 'chou', 3: 'mao', 6: 'wu', 10: 'xu', 11: 'hai' };

  // ── Small helpers ─────────────────────────────────────────────────
  function pairKey(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function elemName(e) { return { en: C.elements[e].en, ko: C.elements[e].ko }; }
  function elemHanja(e) { return C.elements[e].hanja; }
  function lcFirst(t) { return String(t || '').charAt(0).toLowerCase() + String(t || '').slice(1); }

  // Korean particle helper (받침 rules) so dynamic names read naturally:
  //   kind: 'ga' 이/가 · 'neun' 은/는 · 'eul' 을/를 · 'wa' 과/와 · 'i' 이에요/예요 · 'a' 아/야
  function josa(word, kind) {
    var s = String(word || '');
    if (!s) return '';
    var code = s.charCodeAt(s.length - 1);
    var batchim = false;
    if (code >= 0xAC00 && code <= 0xD7A3) batchim = ((code - 0xAC00) % 28) !== 0;
    switch (kind) {
      case 'ga': return s + (batchim ? '이' : '가');
      case 'neun': return s + (batchim ? '은' : '는');
      case 'eul': return s + (batchim ? '을' : '를');
      case 'wa': return s + (batchim ? '과' : '와');
      case 'i': return s + (batchim ? '이에요' : '예요');
      case 'a': return s + (batchim ? '아' : '야');
      default: return s;
    }
  }

  // ── Relation classifiers ──────────────────────────────────────────
  function stemRelation(a, b) {
    if (a === b) return 'same';
    if ((a + 5) % 10 === b || (b + 5) % 10 === a) return 'combine';
    if (Math.abs(a - b) === 6) return 'clash'; // 甲庚 · 乙辛 · 丙壬 · 丁癸
    var ea = E.STEM_ELEM[a], eb = E.STEM_ELEM[b];
    if (ea === eb) return 'sameElem';
    if (E.ELEM_GEN[ea] === eb || E.ELEM_GEN[eb] === ea) return 'generate';
    if (ELEM_KE[ea] === eb || ELEM_KE[eb] === ea) return 'control';
    return 'neutral';
  }

  function branchRelation(a, b) {
    if (a === b) return 'same';
    if ((a + b) % 12 === 1) return 'harmony6';
    for (var i = 0; i < BRANCH_TRINES.length; i++) {
      var g = BRANCH_TRINES[i].members;
      if (g.indexOf(a) >= 0 && g.indexOf(b) >= 0) return 'harmony3';
    }
    if ((a - b + 12) % 12 === 6) return 'clash';
    if ((a + b) % 12 === 7) return 'harm';
    var ea = E.BRANCH_ELEM[a], eb = E.BRANCH_ELEM[b];
    if (ea === eb) return 'sameElem';
    if (E.ELEM_GEN[ea] === eb || E.ELEM_GEN[eb] === ea) return 'generate';
    if (ELEM_KE[ea] === eb || ELEM_KE[eb] === ea) return 'control';
    return 'neutral';
  }

  // ── Five element fill & similarity ────────────────────────────────
  function elementFills(chartA, chartB) {
    var wa = chartA.elements.weighted, wb = chartB.elements.weighted;
    var sa = chartA.elements.surface, sb = chartB.elements.surface;
    var forA = [], forB = [];
    var total = 0;
    ELEMENTS.forEach(function (e) {
      // How much A is missing this element, and how much B can spare.
      var needA = Math.max(0, 2.0 - wa[e]) + (sa[e] === 0 ? 0.6 : 0);
      var giveB = Math.max(0, wb[e] - 1.4) + (sb[e] >= 2 ? 0.5 : 0);
      var gainA = Math.min(needA, giveB);
      if (gainA > 0.25) { forA.push({ element: e, amount: Math.round(gainA * 100) / 100 }); total += gainA; }

      var needB = Math.max(0, 2.0 - wb[e]) + (sb[e] === 0 ? 0.6 : 0);
      var giveA = Math.max(0, wa[e] - 1.4) + (sa[e] >= 2 ? 0.5 : 0);
      var gainB = Math.min(needB, giveA);
      if (gainB > 0.25) { forB.push({ element: e, amount: Math.round(gainB * 100) / 100 }); total += gainB; }
    });
    forA.sort(function (x, y) { return y.amount - x.amount; });
    forB.sort(function (x, y) { return y.amount - x.amount; });

    // Cosine similarity of the weighted element profiles (0..1)
    var dot = 0, na = 0, nb = 0;
    ELEMENTS.forEach(function (e) {
      dot += wa[e] * wb[e]; na += wa[e] * wa[e]; nb += wb[e] * wb[e];
    });
    var sim = (na > 0 && nb > 0) ? dot / Math.sqrt(na * nb) : 0;
    return { forA: forA, forB: forB, total: Math.round(total * 100) / 100, similarity: Math.round(sim * 1000) / 1000 };
  }

  // ── Score (deterministic, clamped 60–98) ──────────────────────────
  function computeScore(stemRel, branchRel, fills, sim, stemA, stemB, branchA, branchB) {
    var s = 68;
    switch (stemRel) {
      case 'combine': s += 14; break;
      case 'generate': s += 7; break;
      case 'sameElem': s += 4; break;
      case 'same': s += 2; break;
      case 'control': s -= 4; break;
      case 'clash': s -= 10; break;
      default: break;
    }
    switch (branchRel) {
      case 'harmony6': s += 12; break;
      case 'harmony3': s += 9; break;
      case 'generate': s += 4; break;
      case 'sameElem': s += 2; break;
      case 'same': s += 3; break;
      case 'control': s -= 2; break;
      case 'harm': s -= 5; break;
      case 'clash': s -= 10; break;
      default: break;
    }
    // Element fill bonus (capped +12)
    s += Math.min(12, Math.round(fills.total * 4));
    // Distribution similarity: small nudge either way
    s += clamp(Math.round((sim - 0.88) * 25), -3, 3);
    // Opposite yin/yang polarity on the Day Master: +2
    if ((stemA % 2) !== (stemB % 2)) s += 2;
    // Same Day Branch polarity is a gentle echo
    if (branchA === branchB) s += 1;

    return clamp(Math.round(s), SCORE_MIN, SCORE_MAX);
  }

  function scoreBand(score) {
    if (score >= 90) return { en: 'Rare synergy', ko: '흔치 않은 케미' };
    if (score >= 82) return { en: 'Strong chemistry', ko: '강한 케미' };
    if (score >= 74) return { en: 'Warm balance', ko: '따뜻한 균형' };
    return { en: 'Slow-burn spark', ko: '천천히 타오르는 불씨' };
  }

  // ── Keyword / tagline / summary ───────────────────────────────────
  function buildKeyword(stemRel, branchRel, fills, sA, sB, bA, bB, stemA, stemB) {
    var dmA = C.stems[stemA], dmB = C.stems[stemB];
    var pinyinA = E.STEM_PINYIN[stemA], pinyinB = E.STEM_PINYIN[stemB];
    var hanjaPair = E.STEMS[stemA] + E.STEMS[stemB];
    var k;

    if (stemRel === 'combine') {
      k = STEM_COMBINE[pairKey(stemA, stemB)] || STEM_COMBINE['0-5'];
      return {
        keyword: { en: 'Magnet & Anchor', ko: '자석과 닻' },
        tagline: {
          en: k.name.en + ' — two halves that complete each other',
          ko: k.name.ko + ' — 서로의 빈칸을 채우는 조합'
        },
        category: 'combine'
      };
    }
    if (branchRel === 'harmony6') {
      k = BRANCH_HARMONY6[pairKey(bA, bB)] || BRANCH_HARMONY6['0-1'];
      return {
        keyword: { en: 'Same Tide', ko: '같은 물결' },
        tagline: {
          en: k.name.en + ' — an easy, lived-in rhythm',
          ko: k.name.ko + ' — 설명 없이 통하는 편안함'
        },
        category: 'harmony'
      };
    }
    if (branchRel === 'harmony3') {
      k = trineFor(bA, bB);
      return {
        keyword: { en: 'Three-Knot Bond', ko: '삼합의 인연' },
        tagline: {
          en: k ? (k.name.en + ' — you move like the same tide') : 'A natural, flowing alliance',
          ko: k ? (k.name.ko + ' — 같은 물결을 타는 사이') : '자연스럽게 흐르는 인연'
        },
        category: 'harmony'
      };
    }
    if (stemRel === 'generate') {
      var gives = E.ELEM_GEN[E.STEM_ELEM[stemA]] === E.STEM_ELEM[stemB];
      return {
        keyword: { en: 'Kindling & Flame', ko: '불씨와 불꽃' },
        tagline: {
          en: gives ? (pinyinA + ' feeds ' + pinyinB + ' — one grows the other') : (pinyinB + ' feeds ' + pinyinA + ' — one grows the other'),
          ko: gives ? (josa(dmA.title.ko, 'ga') + ' ' + josa(dmB.title.ko, 'eul') + ' 키우는 상생의 조합') : (josa(dmB.title.ko, 'ga') + ' ' + josa(dmA.title.ko, 'eul') + ' 키우는 상생의 조합')
        },
        category: 'generate'
      };
    }
    if (stemRel === 'sameElem' || branchRel === 'sameElem' || stemRel === 'same') {
      return {
        keyword: { en: 'Mirror & Echo', ko: '거울 같은 두 사람' },
        tagline: {
          en: 'Same element family — you understand each other fast, and learn to differ kindly',
          ko: '같은 기운, 다른 리듬 — 말이 빨리 통하는 조합'
        },
        category: 'same'
      };
    }
    if (stemRel === 'clash' || branchRel === 'clash' || branchRel === 'harm' || stemRel === 'control') {
      return {
        keyword: { en: 'Spark & Friction', ko: '부딪히며 빛나는 사이' },
        tagline: {
          en: hanjaPair + ' — opposites that magnetize; the friction keeps the spark alive',
          ko: hanjaPair + ' — 부딪힐수록 선명해지는 사이'
        },
        category: 'spark'
      };
    }
    if (fills.total >= 0.9) {
      var top = fills.forA[0] ? { from: 'B', el: fills.forA[0].element } : { from: 'A', el: fills.forB[0] ? fills.forB[0].element : 'earth' };
      var topName = elemName(top.el);
      return {
        keyword: { en: 'Missing Piece', ko: '빈칸을 채우는 짝' },
        tagline: {
          en: 'Element fill — ' + (top.from === 'B' ? pinyinB + '’s ' + topName.en : pinyinA + '’s ' + topName.en) + ' fills the blank your chart was missing',
          ko: (top.from === 'B' ? pinyinB : pinyinA) + '의 ' + topName.ko + ' 기운 — 서로의 빈칸을 채워 주는 조합'
        },
        category: 'fill'
      };
    }
    return {
      keyword: { en: 'Slow Burn', ko: '천천히 깊어지는 사이' },
      tagline: {
        en: 'A quiet, steady pairing that grows deeper with time',
        ko: '천천히, 오래 깊어지는 조합'
      },
      category: 'steady'
    };
  }

  function trineFor(a, b) {
    for (var i = 0; i < BRANCH_TRINES.length; i++) {
      var g = BRANCH_TRINES[i].members;
      if (g.indexOf(a) >= 0 && g.indexOf(b) >= 0) return BRANCH_TRINES[i];
    }
    return null;
  }

  // ── Free highlight (one point, chosen by priority) ───────────────
  function buildPoint(type, data, chartA, chartB) {
    var sA = chartA.dayMaster, sB = chartB.dayMaster;
    var bA = chartA.pillars.day.branchIdx, bB = chartB.pillars.day.branchIdx;
    var dmA = C.stems[sA], dmB = C.stems[sB];
    var pA = E.STEM_PINYIN[sA], pB = E.STEM_PINYIN[sB];
    var hA = E.STEMS[sA], hB = E.STEMS[sB];
    var ea = E.STEM_ELEM[sA], eb = E.STEM_ELEM[sB];
    var pair = pairKey(sA, sB);

    switch (type) {
      case 'stemCombine': {
        var k = STEM_COMBINE[pair] || STEM_COMBINE['0-5'];
        return {
          type: type,
          tag: { en: 'Heavenly stem combination · ' + k.name.en, ko: '천간합 · ' + k.name.ko },
          text: k.line
        };
      }
      case 'stemClash': {
        var sc = STEM_CLASH[pair] || STEM_CLASH['0-6'];
        return {
          type: type,
          tag: { en: 'Heavenly stem clash · ' + sc.name.en, ko: '천간충 · ' + sc.name.ko },
          text: {
            en: 'Your Day Masters form ' + sc.name.en + ' like ' + sc.short.en + '. You react to each other instantly — strong opinions meet strong opinions. The trick is to slow down before answering.',
            ko: hA + hB + ' 천간충 — ' + sc.short.ko + '처럼 서로에게 바로 반응해요. 강한 생각과 강한 생각이 부딪히니, 대답하기 전에 한 박자만 천천히 숨을 고르세요.'
          }
        };
      }
      case 'branchHarmony6': {
        var bh = BRANCH_HARMONY6[pairKey(bA, bB)] || BRANCH_HARMONY6['0-1'];
        return {
          type: type,
          tag: { en: 'Day branch six-harmony · ' + bh.name.en, ko: '일지 육합 · ' + bh.name.ko },
          text: bh.line
        };
      }
      case 'branchHarmony3': {
        var tr = trineFor(bA, bB);
        return {
          type: type,
          tag: { en: 'Day branch trine · ' + (tr ? tr.name.en : ''), ko: '일지 삼합 · ' + (tr ? tr.name.ko : '') },
          text: tr ? tr.line : { en: 'Your day branches share a trine.', ko: '일지가 삼합을 이뤄요.' }
        };
      }
      case 'branchClash': {
        var bc = BRANCH_CLASH[pairKey(bA, bB)] || BRANCH_CLASH['0-6'];
        return {
          type: type,
          tag: { en: 'Day branch clash · ' + bc.name.en, ko: '일지 충 · ' + bc.name.ko },
          text: bc.line
        };
      }
      case 'branchHarm': {
        var bm = BRANCH_HARM[pairKey(bA, bB)] || BRANCH_HARM['0-7'];
        return {
          type: type,
          tag: { en: 'Day branch harm · ' + bm.name.en, ko: '일지 해 · ' + bm.name.ko },
          text: {
            en: 'A minor harm pattern sits between your day branches — small misunderstandings can flare over money or plans. Clarify early and it never grows.',
            ko: '일지에 작은 해(害)가 있어요. 돈이나 약속을 두고 사소한 오해가 피어오르기 쉬우니, 초반에 가볍게 확인하면 커지지 않아요.'
          }
        };
      }
      case 'fill': {
        var f = data;
        var who = f.from === 'B' ? { giver: dmB, giverP: pB, getter: dmA, getterP: pA, getterName: dmA.name, giverName: dmB.name } : { giver: dmA, giverP: pA, getter: dmB, getterP: pB, getterName: dmB.name, giverName: dmA.name };
        var el = f.element;
        return {
          type: type,
          tag: { en: 'Missing element synergy · ' + elemName(el).en + ' (' + elemHanja(el) + ')', ko: '부족한 오행 보완 · ' + elemName(el).ko + '(' + elemHanja(el) + ')' },
          text: {
            en: who.giverP + '’s ' + elemName(el).en + ' supplies what ' + who.getterP + '’s chart was short on. Around ' + who.giverName.en.replace(/^The /, 'the ').toLowerCase() + ', ' + who.getterName.en.replace(/^The /, 'the ').toLowerCase() + ' tends to feel steadier and more like themselves — ' + ELEMENT_TRAITS[el].en + '.',
            ko: who.giver.title.ko + '(' + who.giverName.ko + ')의 ' + elemName(el).ko + ' 기운이 ' + who.getter.title.ko + '(' + who.getterName.ko + ')에게 부족한 기운을 채워 줍니다. 곁에 있을수록 ' + ELEMENT_TRAITS[el].ko + ' 같은 힘이 생겨요.'
          }
        };
      }
      case 'stemGenerate': {
        var gives = E.ELEM_GEN[ea] === eb;
        var from = gives ? { p: pA, h: hA, n: dmA.name } : { p: pB, h: hB, n: dmB.name };
        var to = gives ? { p: pB, h: hB, n: dmB.name } : { p: pA, h: hA, n: dmA.name };
        return {
          type: type,
          tag: { en: 'Generating cycle · ' + elemName(gives ? ea : eb).en + ' → ' + elemName(gives ? eb : ea).en, ko: '상생 · ' + elemName(gives ? ea : eb).ko + ' → ' + elemName(gives ? eb : ea).ko },
          text: {
            en: from.h + ' ' + elemName(gives ? ea : eb).en + ' naturally feeds ' + to.h + ' ' + elemName(gives ? eb : ea).en + '. ' + from.p + ' energizes ' + to.p + ' without trying — a kind of care that feels like momentum.',
            ko: from.h + ' ' + elemName(gives ? ea : eb).ko + ' 기운이 ' + to.h + ' ' + elemName(gives ? eb : ea).ko + ' 기운을 자연스럽게 키워요. ' + from.p + '는 애쓰지 않아도 ' + to.p + '에게 힘을 줍니다. 함께 있으면 앞으로 나아가는 기분이 나요.'
          }
        };
      }
      case 'stemControl': {
        return {
          type: type,
          tag: { en: 'Control cycle · ' + elemName(ea).en + ' ↔ ' + elemName(eb).en, ko: '상극 · ' + elemName(ea).ko + ' ↔ ' + elemName(eb).ko },
          text: {
            en: 'Your Day Master elements sit in a control cycle (' + hA + ' ' + elemName(ea).en + ' ↔ ' + hB + ' ' + elemName(eb).en + '). There is real push-and-pull here — one tends to lead and the other resists, which keeps things honest if you trade the lead now and then.',
            ko: hA + ' ' + elemName(ea).ko + '과 ' + hB + ' ' + elemName(eb).ko + '이 상극 관계예요. 서로 밀고 당기는 힘이 있어서, 한쪽이 늘 이끌려다 보면 다른 쪽이 지칠 수 있어요. 가끔은 주도권을 바꿔 보세요.'
          }
        };
      }
      case 'sameElem': {
        return {
          type: type,
          tag: { en: 'Same element family · ' + elemName(ea).en + ' (' + elemHanja(ea) + ')', ko: '같은 오행 · ' + elemName(ea).ko + '(' + elemHanja(ea) + ')' },
          text: {
            en: 'Both Day Masters share the ' + elemName(ea).en + ' element — you think in a similar language: ' + ELEMENT_TRAITS[ea].en + '. Great understanding comes easily; the trick is not to mirror each other’s weak spots at the same time.',
            ko: '두 사람의 일간이 모두 ' + elemName(ea).ko + ' 기운이에요. ' + ELEMENT_TRAITS[ea].ko + ' 같은 결이 잘 통하죠. 이해는 빠르지만, 같은 약점이 동시에 올라오지 않도록 서로를 한 발짝씩 다르게 움직여 주세요.'
          }
        };
      }
      default: {
        return {
          type: 'neutral',
          tag: { en: 'Steady mix', ko: '차분한 조합' },
          text: {
            en: 'No dramatic clash or headline combination between your Day Masters — the bond is built on everyday trust rather than fireworks. Your element balance is where your secret chemistry lives.',
            ko: '일간·일지가 크게 부딪히거나 크게 합하지는 않아요. 불꽃보다 매일의 신뢰로 쌓이는 사이예요. 비밀 케미는 오행의 균형에 숨어 있습니다.'
          }
        };
      }
    }
  }

  function pickHighlight(stemRel, branchRel, fills, chartA, chartB) {
    var points = collectPoints(stemRel, branchRel, fills, chartA, chartB);
    return points[0] || buildPoint('neutral', null, chartA, chartB);
  }

  function collectPoints(stemRel, branchRel, fills, chartA, chartB) {
    var list = [];
    var sA = chartA.dayMaster, sB = chartB.dayMaster;
    var bA = chartA.pillars.day.branchIdx, bB = chartB.pillars.day.branchIdx;

    if (stemRel === 'combine') list.push(buildPoint('stemCombine', null, chartA, chartB));
    if (branchRel === 'harmony6') list.push(buildPoint('branchHarmony6', null, chartA, chartB));
    if (branchRel === 'harmony3') list.push(buildPoint('branchHarmony3', null, chartA, chartB));
    if (stemRel === 'clash') list.push(buildPoint('stemClash', null, chartA, chartB));
    if (branchRel === 'clash') list.push(buildPoint('branchClash', null, chartA, chartB));
    if (branchRel === 'harm') list.push(buildPoint('branchHarm', null, chartA, chartB));
    if (stemRel === 'control') list.push(buildPoint('stemControl', null, chartA, chartB));
    if (fills.forA.length) list.push(buildPoint('fill', { from: 'B', element: fills.forA[0].element }, chartA, chartB));
    if (fills.forB.length) list.push(buildPoint('fill', { from: 'A', element: fills.forB[0].element }, chartA, chartB));
    if (stemRel === 'generate') list.push(buildPoint('stemGenerate', null, chartA, chartB));
    if (stemRel === 'sameElem') list.push(buildPoint('sameElem', null, chartA, chartB));
    if (!list.length) list.push(buildPoint('neutral', null, chartA, chartB));
    return list;
  }

  // ── Summary one-liner ─────────────────────────────────────────────
  function buildSummary(stemRel, branchRel, fills, chartA, chartB, keyword) {
    var dmA = C.stems[chartA.dayMaster], dmB = C.stems[chartB.dayMaster];
    var elA = elemName(E.STEM_ELEM[chartA.dayMaster]), elB = elemName(E.STEM_ELEM[chartB.dayMaster]);
    var fillTop = fills.forA[0] ? { who: 'B', el: fills.forA[0].element } : (fills.forB[0] ? { who: 'A', el: fills.forB[0].element } : null);

    var en, ko;
    if (stemRel === 'combine') {
      en = dmA.title.en + ' and ' + dmB.title.en + ' lock together like ' + (STEM_COMBINE[pairKey(chartA.dayMaster, chartB.dayMaster)] || STEM_COMBINE['0-5']).short.en + ' — instant pull, easy rhythm. ' +
        (fillTop ? 'You also fill each other’s gaps: ' + (fillTop.who === 'B' ? dmB.title.en : dmA.title.en) + ' brings the ' + elemName(fillTop.el).en + ' the other chart needed.' : 'Your element mix is close, so the spark comes from difference in style rather than needs.');
      ko = josa(dmA.title.ko, 'wa') + ' ' + josa(dmB.title.ko, 'ga') + ' ' + (STEM_COMBINE[pairKey(chartA.dayMaster, chartB.dayMaster)] || STEM_COMBINE['0-5']).short.ko + '처럼 맞물려요. 끌림이 빠르고 호흡이 편한 사이. ' +
        (fillTop ? josa(fillTop.who === 'B' ? dmB.title.ko : dmA.title.ko, 'ga') + ' 상대에게 부족한 ' + elemName(fillTop.el).ko + ' 기운을 채워 줍니다.' : '오행 분포가 비슷해 서로의 빈칸은 적지만, 다른 스타일에서 설렘이 나요.');
    } else if (stemRel === 'clash' || branchRel === 'clash') {
      en = 'You two are not a quiet pair — ' + dmA.title.en + ' (' + elA.en + ') and ' + dmB.title.en + ' (' + elB.en + ') rub against each other and spark. ' +
        (fills.total >= 0.6 ? 'Underneath the friction, your elements settle each other: whoever needs ' + (fillTop ? elemName(fillTop.el).en : 'balance') + ' gets it from the other.' : 'Difference is your engine; give each other room between rounds.');
      ko = '조용한 커플은 아니에요. ' + josa(dmA.title.ko, 'wa') + ' ' + josa(dmB.title.ko, 'ga') + ' 부딪히며 불꽃을 만들어요. ' +
        (fills.total >= 0.6 ? '다만 그 아래에서 오행이 서로를 받쳐 줍니다. 부족한 ' + (fillTop ? elemName(fillTop.el).ko + ' 기운을 상대가 채워 줘요.' : '기운을 서로 채워요.') : '다름이 이 관계의 엔진이니, 한 판 끝나면 숨 고를 공간을 주세요.');
    } else if (branchRel === 'harmony6' || branchRel === 'harmony3') {
      en = 'Your day branches lock in harmony — ' + dmA.title.en + ' × ' + dmB.title.en + ' feels familiar from day one. ' +
        (fillTop ? (fillTop.who === 'B' ? dmB.title.en : dmA.title.en) + '’s ' + elemName(fillTop.el).en + ' quietly tops up what the other chart lacked.' : 'Similar element profiles mean you understand each other without explanations.');
      ko = '일지가 합을 이뤄요. ' + dmA.title.ko + ' × ' + dmB.title.ko + ', 처음부터 낯설지 않은 조합입니다. ' +
        (fillTop ? (fillTop.who === 'B' ? dmB.title.ko : dmA.title.ko) + '의 ' + elemName(fillTop.el).ko + ' 기운이 상대의 빈칸을 조용히 채워 줘요.' : '오행 분포가 비슷해 설명하지 않아도 서로를 알아봅니다.');
    } else if (keyword.category === 'fill') {
      en = 'This pairing is built on balance: ' + (fillTop.who === 'B' ? dmB.title.en + '’s ' + elemName(fillTop.el).en + ' fills what ' + dmA.title.en + ' was missing' : dmA.title.en + '’s ' + elemName(fillTop.el).en + ' fills what ' + dmB.title.en + ' was missing') + '. You steady each other without noticing.';
      ko = '이 조합의 핵심은 균형이에요. ' + (fillTop.who === 'B' ? dmB.title.ko + '의 ' + elemName(fillTop.el).ko + ' 기운이 ' + dmA.title.ko + '에게 부족한 부분을 채워 줍니다' : dmA.title.ko + '의 ' + elemName(fillTop.el).ko + ' 기운이 ' + dmB.title.ko + '에게 부족한 부분을 채워 줍니다') + '. 곁에 있을수록 마음이 놓이는 사이예요.';
    } else if (stemRel === 'generate') {
      en = dmA.title.en + ' (' + elA.en + ') and ' + dmB.title.en + ' (' + elB.en + ') feed each other — one brings the idea, the other brings the staying power. Your chemistry grows more certain with time.';
      ko = josa(dmA.title.ko, 'wa') + ' ' + josa(dmB.title.ko, 'ga') + ' 서로를 키워 주는 상생의 조합. 한 사람이 불씨를, 다른 사람이 꾸준함을 보태요. 시간이 갈수록 더 분명해지는 케미입니다.';
    } else {
      en = dmA.title.en + ' × ' + dmB.title.en + ' — a comfortable, honest pairing where trust builds in small, everyday ways rather than in a single spark.';
      ko = dmA.title.ko + ' × ' + dmB.title.ko + ' — 큰 불꽃보다 작은 일상의 신뢰로 쌓이는 편안하고 솔직한 조합이에요.';
    }
    return { en: en, ko: ko };
  }

  // ── Paid report: 4 sections ───────────────────────────────────────
  function monthName(m, lang) {
    return lang === 'ko' ? (m.month + '월') : MONTH_EN[m.month - 1];
  }

  function analyseMonths(chartA, chartB) {
    var dmA = chartA.dayMaster, dmB = chartB.dayMaster;
    var rows = E.MONTHS_2027.map(function (m) {
      var stemIdx = E.STEMS.indexOf(m.gz[0]);
      var tgA = E.tenGod(dmA, stemIdx), tgB = E.tenGod(dmB, stemIdx);
      var modeA = C.monthLines[tgA].mode, modeB = C.monthLines[tgB].mode;
      var score = 0;
      if (modeA === 'hold' || modeB === 'hold') score = 0;
      else if (modeA === modeB) score = 2;
      else score = 1; // push + act
      return { m: m, modeA: modeA, modeB: modeB, score: score };
    });
    var best = rows.filter(function (r) { return r.score === 2; });
    var good = rows.filter(function (r) { return r.score === 1; });
    var picks = best.concat(good).slice(0, 3);
    if (picks.length < 3) {
      var holds = rows.filter(function (r) { return r.score === 0; });
      picks = picks.concat(holds.slice(0, 3 - picks.length));
    }
    return { rows: rows, picks: picks, best: best };
  }

  function buildReport(ctx) {
    var chartA = ctx.chartA, chartB = ctx.chartB;
    var sA = chartA.dayMaster, sB = chartB.dayMaster;
    var bA = chartA.pillars.day.branchIdx, bB = chartB.pillars.day.branchIdx;
    var dmA = C.stems[sA], dmB = C.stems[sB];
    var pA = E.STEM_PINYIN[sA], pB = E.STEM_PINYIN[sB];
    var eA = elemName(E.STEM_ELEM[sA]), eB = elemName(E.STEM_ELEM[sB]);
    var elA = chartA.elements, elB = chartB.elements;
    var stemRel = ctx.stemRel, branchRel = ctx.branchRel, fills = ctx.fills;
    var y = { A: C.year2027[sA], B: C.year2027[sB] };
    var relYearA = C.branch2027[BRANCH2027_KEY[bA] || 'other'];
    var relYearB = C.branch2027[BRANCH2027_KEY[bB] || 'other'];
    var months = analyseMonths(chartA, chartB);

    var report = [];

    // ── 1. Communication & Chemistry ──
    var commBlocks = [];
    commBlocks.push({
      p: {
        en: dmA.title.en + ' (' + eA.en + ') communicates the way a ' + dmA.name.en.replace(/^The /, '').toLowerCase() + ' loves: ' + dmA.love.en + ' Under stress, watch for ' + dmA.shadow.en.charAt(0).toLowerCase() + dmA.shadow.en.slice(1),
        ko: dmA.title.ko + '(' + eA.ko + ') — ' + dmA.love.ko + ' 스트레스를 받으면 ' + dmA.shadow.ko + ' 이런 모습이 올라오니 미리 알아 두면 좋아요.'
      }
    });
    commBlocks.push({
      p: {
        en: dmB.title.en + ' (' + eB.en + ') loves like this: ' + dmB.love.en + ' Under stress, watch for ' + dmB.shadow.en.charAt(0).toLowerCase() + dmB.shadow.en.slice(1),
        ko: dmB.title.ko + '(' + eB.ko + ') — ' + dmB.love.ko + ' 스트레스를 받으면 ' + dmB.shadow.ko + ' 이런 모습이 나와요.'
      }
    });
    commBlocks.push({ p: commDynamic(stemRel, branchRel, ctx, dmA, dmB, pA, pB, eA, eB, bA, bB, sA, sB) });
    commBlocks.push({ p: commTip(sA, sB, stemRel, chartA, chartB) });

    report.push({
      id: 'comm',
      no: '01',
      title: { en: 'Communication & Chemistry', ko: '소통과 케미 — 성격·연락·싸울 때 패턴' },
      blocks: commBlocks
    });

    // ── 2. Love Timing & 2027 Fire Goat Flow ──
    var flowBlocks = [];
    flowBlocks.push({
      p: {
        en: '2027 is Ding Fire over Wei Earth — the Red Fire Goat. Fire warms and Earth settles: a year for making things official, cozy and steady rather than rushing. ' +
          'For ' + pA + ', the year’s keyword is “' + y.A.kw.en + '”. For ' + pB + ', it is “' + y.B.kw.en + '”.',
        ko: '2027년은 정화(丁火)가 미토(未土) 위에 앉은 정미년, 붉은 불의 양 해예요. 불은 따뜻하게 데우고 흙은 중심을 잡아 주니, 서두르기보다 관계를 공식적이고 포근하게 다지는 해입니다. ' +
          dmA.title.ko + '에게 2027년의 키워드는 “' + y.A.kw.ko + '”, ' + dmB.title.ko + '에게는 “' + y.B.kw.ko + '”예요.'
      }
    });
    flowBlocks.push({
      p: {
        en: 'What 2027 asks of each of you — ' + pA + ': ' + y.A.tip.en + ' ' + pB + ': ' + y.B.tip.en,
        ko: '2027년이 두 사람에게 바라는 것 — ' + dmA.title.ko + ': ' + y.A.tip.ko + ' ' + dmB.title.ko + ': ' + y.B.tip.ko
      }
    });
    flowBlocks.push({
      p: {
        en: 'Your day branches meet the Goat this way — ' + pA + ' (' + relYearA.tag.en + '): ' + relYearA.line.en + ' ' + pB + ' (' + relYearB.tag.en + '): ' + relYearB.line.en,
        ko: '두 사람의 일지가 2027 양(未)과 만나는 방식 — ' + dmA.title.ko + '(' + relYearA.tag.ko + '): ' + relYearA.line.ko + ' ' + dmB.title.ko + '(' + relYearB.tag.ko + '): ' + relYearB.line.ko
      }
    });
    var picks = months.picks.map(function (r) {
      var mode = r.score === 2 ? r.modeA : (r.score === 1 ? 'act' : 'hold');
      var labelEn = r.score === 2 ? ('Both ' + C.modes2027[r.modeA].en) : (r.score === 1 ? 'PUSH + ACT' : 'HOLD — rest');
      var labelKo = r.score === 2 ? (C.modes2027[r.modeA].ko + '·' + C.modes2027[r.modeA].en) : (r.score === 1 ? '행동·ACT' : '충전·HOLD');
      return {
        en: monthName(r.m, 'en') + ' (' + r.m.period.en + ') · ' + labelEn + ' — ' + MODE_COUPLE[mode].en + '.',
        ko: monthName(r.m, 'ko') + ' (' + r.m.period.ko + ') · ' + labelKo + ' — ' + MODE_COUPLE[mode].ko + '.'
      };
    });
    flowBlocks.push({
      h: { en: 'Best months for the two of you', ko: '두 사람에게 좋은 달' },
      list: picks
    });
    var bestNames = months.best.slice(0, 3).map(function (r) { return monthName(r.m, 'en'); });
    var bestNamesKo = months.best.slice(0, 3).map(function (r) { return monthName(r.m, 'ko'); });
    flowBlocks.push({
      p: {
        en: months.best.length
          ? 'Months when both charts are moving in the same direction (ACT or PUSH together): ' + bestNames.join(', ') + '. Use one of them for a trip, a proposal, or a big shared decision.'
          : 'No month has both charts in the same action mode this year — so plan around each other: let the one in PUSH lead the decision and the one in ACT plan the fun.',
        ko: months.best.length
          ? '두 사람의 기운이 같은 방향(행동·밀어붙이기)으로 움직이는 달: ' + bestNamesKo.join(', ') + '. 여행, 고백, 큰 결정처럼 둘이 함께 움직일 일은 이 달에 잡아 보세요.'
          : '두 사람이 같은 행동 모드로 겹치는 달은 올해 없어요. 그래서 더 중요해요 — 결정은 밀어붙이는 쪽이, 즐거움은 행동하는 쪽이 맡아 주세요.'
      }
    });
    report.push({
      id: 'timing',
      no: '02',
      title: { en: 'Love Timing & 2027 Fire Goat Flow', ko: '2027 정미년, 두 사람의 연애 타이밍' },
      blocks: flowBlocks
    });

    // ── 3. Missing Element Synergy & Balance Tips ──
    var elemBlocks = [];
    elemBlocks.push({
      p: {
        en: pA + '’s chart: strongest ' + elemName(elA.dominant).en + ' (' + elA.weighted[elA.dominant] + '), quietest ' + elemName(elA.weakest).en + ' (' + elA.weighted[elA.weakest] + ')' + (elA.missing.length ? ', missing ' + elA.missing.map(function (e) { return elemName(e).en; }).join(' & ') : ', with all five elements present') + '. ' +
          pB + '’s chart: strongest ' + elemName(elB.dominant).en + ' (' + elB.weighted[elB.dominant] + '), quietest ' + elemName(elB.weakest).en + ' (' + elB.weighted[elB.weakest] + ')' + (elB.missing.length ? ', missing ' + elB.missing.map(function (e) { return elemName(e).en; }).join(' & ') : ', with all five elements present') + '.',
        ko: dmA.title.ko + '의 사주: ' + elemName(elA.dominant).ko + ' 기운이 가장 강하고(' + elA.weighted[elA.dominant] + '), ' + elemName(elA.weakest).ko + ' 기운이 가장 약해요(' + elA.weighted[elA.weakest] + ')' + (elA.missing.length ? ', ' + josa(elA.missing.map(function (e) { return elemName(e).ko; }).join('·'), 'neun') + ' 아예 없어요' : ', 오행 다섯 개가 모두 있어요') + '. ' +
          dmB.title.ko + '의 사주: ' + elemName(elB.dominant).ko + ' 기운이 가장 강하고(' + elB.weighted[elB.dominant] + '), ' + elemName(elB.weakest).ko + ' 기운이 가장 약해요(' + elB.weighted[elB.weakest] + ')' + (elB.missing.length ? ', ' + josa(elB.missing.map(function (e) { return elemName(e).ko; }).join('·'), 'neun') + ' 아예 없어요' : ', 오행 다섯 개가 모두 있어요') + '.'
      }
    });
    var fillLines = [];
    if (fills.forA.length) {
      fillLines.push({
        en: pB + ' brings ' + fills.forA.map(function (f) { return elemName(f.element).en + ' (' + elemHanja(f.element) + ')'; }).join(', ') + ' — the element' + (fills.forA.length > 1 ? 's' : '') + ' ' + pA + '’s chart needs most. ' + pA + ' feels steadier, calmer and more confident around ' + pB + '.',
        ko: josa(dmB.title.ko, 'ga') + ' ' + fills.forA.map(function (f) { return elemName(f.element).ko + '(' + elemHanja(f.element) + ')'; }).join(', ') + ' 기운을 채워 줘요 — ' + dmA.title.ko + '에게 가장 필요한 기운이에요. ' + dmB.title.ko + ' 곁에서 ' + josa(dmA.title.ko, 'neun') + ' 한결 안정되고 자신감이 생겨요.'
      });
    }
    if (fills.forB.length) {
      fillLines.push({
        en: pA + ' brings ' + fills.forB.map(function (f) { return elemName(f.element).en + ' (' + elemHanja(f.element) + ')'; }).join(', ') + ' — what ' + pB + '’s chart was short on. ' + pB + ' can relax and recharge simply by being around ' + pA + '.',
        ko: josa(dmA.title.ko, 'ga') + ' ' + fills.forB.map(function (f) { return elemName(f.element).ko + '(' + elemHanja(f.element) + ')'; }).join(', ') + ' 기운을 채워 줘요 — ' + dmB.title.ko + '에게 부족했던 기운이에요. ' + dmA.title.ko + ' 곁에 있으면 ' + josa(dmB.title.ko, 'neun') + ' 편안히 충전돼요.'
      });
    }
    if (!fillLines.length) {
      fillLines.push({
        en: 'Your element profiles are close, so neither chart is a strong “supply” for the other — you are more like mirrors. The balance comes from taking turns being the steady one.',
        ko: '두 사람의 오행 분포가 비슷해서 한쪽이 다른 쪽을 강하게 채워 주는 편은 아니에요. 거울처럼 닮은 사이예요. 그래서 번갈아 든든한 쪽을 맡아 주는 게 중요합니다.'
      });
    }
    elemBlocks.push({ h: { en: 'What each of you supplies', ko: '서로가 채워 주는 기운' }, list: fillLines });

    var tipAel = fills.forA.length ? null : (elA.missing[0] || elA.weakest);
    var tipBel = fills.forB.length ? null : (elB.missing[0] || elB.weakest);
    elemBlocks.push({
      p: {
        en: 'Balance tip for ' + pA + ': your quiet element is ' + elemName(elA.missing[0] || elA.weakest).en + ' — ' + lcFirst(ELEMENT_TIPS[elA.missing[0] || elA.weakest].en) + (tipAel && fills.forB.length ? ' ' + pB + ' can help: lean on their ' + elemName(fills.forB[0].element).en + ' energy when you feel drained.' : ''),
        ko: josa(dmA.title.ko, 'eul') + ' 위한 균형 팁: 부족한 기운은 ' + josa(elemName(elA.missing[0] || elA.weakest).ko, 'i') + '. ' + ELEMENT_TIPS[elA.missing[0] || elA.weakest].ko + (tipAel && fills.forB.length ? ' ' + josa(dmB.title.ko, 'ga') + ' 가진 ' + elemName(fills.forB[0].element).ko + ' 기운에 기대어 보세요.' : '')
      }
    });
    elemBlocks.push({
      p: {
        en: 'Balance tip for ' + pB + ': your quiet element is ' + elemName(elB.missing[0] || elB.weakest).en + ' — ' + lcFirst(ELEMENT_TIPS[elB.missing[0] || elB.weakest].en) + (tipBel && fills.forA.length ? ' ' + pA + ' can help: lean on their ' + elemName(fills.forA[0].element).en + ' energy when you feel drained.' : ''),
        ko: josa(dmB.title.ko, 'eul') + ' 위한 균형 팁: 부족한 기운은 ' + josa(elemName(elB.missing[0] || elB.weakest).ko, 'i') + '. ' + ELEMENT_TIPS[elB.missing[0] || elB.weakest].ko + (tipBel && fills.forA.length ? ' ' + josa(dmA.title.ko, 'ga') + ' 가진 ' + elemName(fills.forA[0].element).ko + ' 기운에 기대어 보세요.' : '')
      }
    });
    if (fills.forA.length || fills.forB.length) {
      var dateEl = (fills.forA[0] || fills.forB[0]).element;
      elemBlocks.push({
        p: {
          en: 'Your shared lucky element for dates and gifts: ' + elemName(dateEl).en + ' — ' + lcFirst(ELEMENT_TIPS[dateEl].en) + '.',
          ko: '데이트와 선물에 좋은 두 사람의 행운 오행은 ' + josa(elemName(dateEl).ko, 'i') + '. ' + ELEMENT_TIPS[dateEl].ko
        }
      });
    }
    report.push({
      id: 'elements',
      no: '03',
      title: { en: 'Missing Element Synergy & Balance Tips', ko: '서로 채워 주는 오행과 균형 팁' },
      blocks: elemBlocks
    });

    // ── 4. Relationship Longevity & Green/Red Flags ──
    var longBlocks = [];
    longBlocks.push({ p: longevityLine(stemRel, branchRel, fills, ctx, dmA, dmB, pA, pB) });
    var greens = greenFlags(ctx, dmA, dmB, pA, pB, sA, sB, y);
    var reds = redFlags(ctx, dmA, dmB, pA, pB, chartA, chartB, sA, sB, fills);
    longBlocks.push({ h: { en: 'Green flags', ko: '그린 플래그 — 이 관계의 힘' }, list: greens });
    longBlocks.push({ h: { en: 'Red flags & watch-outs', ko: '레드 플래그 — 조심할 지점' }, list: reds });
    longBlocks.push({
      p: {
        en: 'The one habit that keeps this pairing strong: once a season, ask each other the question you would ask about someone you just met — “What do you want these days?” — and listen all the way to the end.',
        ko: '이 관계를 오래 단단하게 지켜 주는 습관 하나: 계절이 바뀔 때마다 “요즘 뭐가 제일 갖고 싶어?”처럼 처음 만난 사람에게 묻듯 서로를 다시 물어봐 주세요. 끝까지 들어 주는 것만으로 충분합니다.'
      }
    });
    report.push({
      id: 'longevity',
      no: '04',
      title: { en: 'Relationship Longevity & Green/Red Flags', ko: '오래가는 관계 — 그린 플래그 · 레드 플래그' },
      blocks: longBlocks
    });

    return report;
  }

  function commDynamic(stemRel, branchRel, ctx, dmA, dmB, pA, pB, eA, eB, bA, bB, sA, sB) {
    var shapeEn = '', shapeKo = '';
    if (stemRel === 'combine') {
      shapeEn = 'Because your Day Masters form a classic stem combination, conversations tend to sync quickly — you often finish each other’s sentences. You also share a taste for keeping the peace, so don’t let the harmony skip the honest parts.';
      shapeKo = '천간합이 이뤄진 사이답게 대화의 결이 빠르게 맞아요. 말끝을 서로 이어 주는 일이 잦죠. 평화를 좋아하는 마음도 닮아서, 다정함 속에 솔직한 말을 잊지 않는 게 좋아요.';
    } else if (stemRel === 'clash') {
      shapeEn = 'Your Day Masters are in a stem clash: both of you are quick, candid and certain, so sparks fly fast — in arguments and in chemistry alike. Nothing is left unsaid for long, and repair is usually just as quick.';
      shapeKo = '천간충이 있는 사이: 둘 다 빠르고 솔직하고 확신이 강해서, 다툼에서도 설렘에서도 불꽃이 빨리 튀어요. 할 말은 오래 묻어 두지 않고, 화해도 그만큼 빠른 편입니다.';
    } else if (stemRel === 'generate') {
      shapeEn = 'Your Day Masters sit in a generating cycle: one of you naturally draws the other out. The giver should say when they need care too — the receiver should ask.';
      shapeKo = '일간이 상생 관계예요. 한 사람이 다른 사람의 말문을 자연스럽게 열어 줍니다. 주는 쪽도 “나도 챙겨 줘”라고 말하고, 받는 쪽은 먼저 물어봐 주세요.';
    } else if (stemRel === 'control') {
      shapeEn = 'Your Day Masters are in a control cycle: one tends to set the pace and the other pushes back. It keeps you honest, but watch for one voice always deciding.';
      shapeKo = '일간이 상극 관계예요. 한 사람이 흐름을 잡으려 하고 다른 사람이 밀어내듯 맞서요. 솔직해지는 면은 좋지만, 늘 한쪽 목소리가 결정하지 않도록 조심하세요.';
    } else {
      shapeEn = 'Your Day Masters share an element family: you understand each other’s moods without much explanation — including the unspoken ones.';
      shapeKo = '일간이 같은 오행 가족이에요. 설명하지 않아도 서로의 기분을 알아봐요 — 말하지 않은 기분까지요.';
    }

    if (branchRel === 'harmony6' || branchRel === 'harmony3') {
      shapeEn += ' Your day branches also harmonize, so everyday contact feels easy — small texts, shared mealtimes and routines come naturally.';
      shapeKo += ' 게다가 일지도 합을 이뤄서, 짧은 연락이나 함께하는 식사·루틴 같은 일상의 호흡이 편안해요.';
    } else if (branchRel === 'clash') {
      shapeEn += ' Your day branches clash, though — trigger points can appear over small territory issues (time, tidiness, “who called last”). Name the pattern before it names you.';
      shapeKo += ' 다만 일지가 충을 이뤄요. 시간, 정리, “누가 먼저 연락했나” 같은 작은 영역에서 신경이 곤두서기 쉬워요. 그 패턴에 이름을 붙여 미리 알아채는 게 좋아요.';
    } else if (branchRel === 'harm') {
      shapeEn += ' Your day branches sit in a minor harm — little misunderstandings can pile up around money or plans if left unspoken.';
      shapeKo += ' 일지에 작은 해가 있어서, 돈이나 약속을 두고 사소한 오해가 쌓이지 않도록 그때그때 짚어 주세요.';
    }

    var yangA = sA % 2 === 0, yangB = sB % 2 === 0;
    var first = yangA ? pA : pB, second = yangA ? pB : pA;
    var firstKo = yangA ? dmA.title.ko : dmB.title.ko, secondKo = yangA ? dmB.title.ko : dmA.title.ko;
    var polEn, polKo;
    if (yangA !== yangB) {
      polEn = 'In a tense moment, let ' + first + ' state the topic plainly first, then give ' + second + ' a few minutes of quiet to answer in their own way. One leads with direction, the other with nuance — both are needed.';
      polKo = '해소가 필요할 땐 ' + josa(firstKo, 'ga') + ' 먼저 핵심을 담백하게 말하고, ' + secondKo + '에게 자기 방식으로 답할 몇 분의 여유를 주세요. 한 사람은 방향을, 다른 사람은 결을 맡습니다.';
    } else {
      polEn = 'You share the same yin/yang polarity, so you both react at a similar speed — which can mean both talking at once, or both waiting for the other to speak first. Take turns opening the conversation.';
      polKo = '같은 음양 성향이라 반응 속도가 비슷해요. 둘 다 동시에 말하거나, 둘 다 상대가 먼저 말해 주길 기다리기 쉬우니 번갈아 먼저 문을 열어 주세요.';
    }
    return { en: shapeEn + ' ' + polEn, ko: shapeKo + ' ' + polKo };
  }

  function commTip(sA, sB, stemRel, chartA, chartB) {
    var yangA = sA % 2 === 0, yangB = sB % 2 === 0;
    var pA = E.STEM_PINYIN[sA], pB = E.STEM_PINYIN[sB];
    var whenA = chartA.elements.strength.label, whenB = chartB.elements.strength.label;
    var tipEn, tipKo;
    if (stemRel === 'clash') {
      tipEn = 'Argument rule for this pair: pause for 20 minutes before replying to a sharp message. Your words are fast and accurate — give them time to become kind.';
      tipKo = '이 조합의 다툼 규칙: 날카로운 메시지에는 20분을 두고 답하세요. 두 사람의 말은 빠르고 정확하니, 다정해질 시간을 주는 겁니다.';
    } else if (whenA === 'strong' && whenB === 'gentle' || whenA === 'gentle' && whenB === 'strong') {
      var strongP = whenA === 'strong' ? pA : pB, gentleP = whenA === 'strong' ? pB : pA;
      var strongKo = whenA === 'strong' ? C.stems[sA].title.ko : C.stems[sB].title.ko;
      var gentleKo = whenA === 'strong' ? C.stems[sB].title.ko : C.stems[sA].title.ko;
      tipEn = strongP + ' carries more momentum, ' + gentleP + ' reads the emotional weather first. Before deciding for both, ask: “Is this okay with you?” — the yes keeps the bond equal.';
      tipKo = josa(strongKo, 'neun') + ' 추진력이, ' + josa(gentleKo, 'neun') + ' 감정의 날씨를 먼저 읽어요. 둘 다 결정하기 전에 “이거 괜찮아?”라고 물어보세요. 그 한 마디가 관계의 균형을 지킵니다.';
    } else if (yangA !== yangB) {
      tipEn = 'Set a weekly 15-minute “check-in” without phones: one asks, one listens, then swap. Small and regular beats long and rare.';
      tipKo = '휴대폰 없는 15분 ‘주간 체크인’을 정해 보세요. 한 사람이 묻고 한 사람이 듣고, 다음엔 바꿔요. 길고 드문 대화보다 짧고 잦은 대화가 이깁니다.';
    } else {
      tipEn = 'When you disagree, restate the other person’s point in one sentence before making yours. It slows the tempo just enough for the real issue to show.';
      tipKo = '의견이 다를 때, 내 말을 꺼내기 전에 상대의 말을 한 문장으로 정리해 보세요. 속도가 살짝 느려지면서 진짜 쟁점이 보입니다.';
    }
    return { en: tipEn, ko: tipKo };
  }

  function longevityLine(stemRel, branchRel, fills, ctx, dmA, dmB, pA, pB) {
    var en, ko;
    var tA = dmA.title.ko, tB = dmB.title.ko;
    var whoKo = josa(tA, 'wa') + ' ' + josa(tB, 'neun');
    var strong = (stemRel === 'combine' || branchRel === 'harmony6' || branchRel === 'harmony3');
    var fric = (stemRel === 'clash' || branchRel === 'clash' || branchRel === 'harm' || stemRel === 'control');
    if (strong && !fric) {
      en = 'This is a long-game pairing. ' + pA + ' and ' + pB + ' have the kind of natural glue that makes years feel short — shared rhythm, quick repair and enough difference to stay curious. Longevity depends less on chemistry than on keeping a little adventure in the routine.';
      ko = '오래가는 조합이에요. ' + whoKo + ' 세월이 짧게 느껴질 만큼 자연스러운 접착력이 있습니다. 호흡이 잘 맞고 화해도 빠르며, 호기심을 남길 만큼의 다름도 있어요. 케미보다 일상에 작은 모험을 계속 남기는지가 장수의 열쇠입니다.';
    } else if (fric && !strong) {
      en = 'Friction is part of this chemistry — ' + pA + ' and ' + pB + ' push each other in ways that are either energizing or exhausting, depending on how you handle conflict. Pairs like this tend to be vivid and memorable; longevity comes from choosing the pause before the spar.';
      ko = '이 케미에는 마찰이 따라옵니다. ' + whoKo + ' 서로를 밀어붙이는 사이인데, 갈등을 다루는 방식에 따라 그것이 에너지가 되거나 지침이 돼요. 이런 인연은 선명하고 기억에 남는 편입니다. 장수는 한 판 싸우기 전에 한 박자 쉬어 가는 선택에서 나와요.';
    } else if (strong && fric) {
      en = 'A mix of glue and grit: your charts both attract and challenge each other. That tension is why the spark does not fade, but it asks for maturity — a shared ritual of repair after every rough patch keeps the bond strong.';
      ko = '접착력과 마찰이 함께 있는 조합이에요. 끌리면서도 서로를 자극하니 불꽃이 쉽게 식지 않습니다. 대신 성숙함이 필요해요. 거친 순간 뒤에 꼭 화해하는 작은 의식을 만들면 관계가 단단해집니다.';
    } else {
      en = 'This is a steady-burn pairing: no dramatic highs or lows, just trust building slowly. ' + pA + ' and ' + pB + ' do best when they keep choosing each other in small ways — a message in the morning, a shared meal, a plan for the weekend.';
      ko = '천천히 타오르는 조합이에요. 극적인 기복보다 신뢰가 차곡차곡 쌓이는 사이입니다. ' + whoKo + ' 아침의 짧은 메시지, 함께하는 한 끼, 주말 약속처럼 작은 선택을 반복할 때 가장 잘 어울려요.';
    }
    if (fills.total >= 1.2) {
      en += ' Your elements also top each other up, which makes the bond feel unusually restful over time.';
      ko += ' 오행이 서로의 부족한 곳을 채워 줘서, 시간이 지날수록 유난히 편안한 관계가 됩니다.';
    }
    return { en: en, ko: ko };
  }

  function greenFlags(ctx, dmA, dmB, pA, pB, sA, sB, y) {
    var list = [];
    var stemRel = ctx.stemRel, branchRel = ctx.branchRel, fills = ctx.fills;
    if (stemRel === 'combine') list.push({
      en: 'Instant rapport — conversations and plans click into place with little effort.',
      ko: '빠른 호흡 — 대화와 계획이 큰 노력 없이 착착 맞아요.'
    });
    if (branchRel === 'harmony6' || branchRel === 'harmony3') list.push({
      en: 'Day branches in harmony — everyday life together feels natural, not negotiated.',
      ko: '일지의 합 — 함께하는 일상이 협상이 아니라 자연스러움으로 흘러요.'
    });
    if (fills.total >= 0.9) list.push({
      en: 'You genuinely recharge each other — one supplies the element the other’s chart lacks.',
      ko: '함께 있으면 서로가 충전돼요 — 한 사람이 다른 사람에게 부족한 오행을 채워 줍니다.'
    });
    if (stemRel === 'generate') list.push({
      en: 'One of you brings momentum, the other brings staying power — a natural engine.',
      ko: '한 사람은 추진력을, 다른 사람은 꾸준함을 — 자연스러운 엔진이 있어요.'
    });
    if (sA % 2 !== sB % 2) list.push({
      en: 'Yang and Yin balance: one pushes forward, the other reads the room — you cover each other’s blind spots.',
      ko: '양과 음의 균형 — 한 사람이 앞으로 밀면 다른 사람이 분위기를 읽어요. 서로의 사각지대를 채워 줍니다.'
    });
    if (y.A.kw && (y.A.kw.en === 'The magnet year' || y.B.kw.en === 'The magnet year')) list.push({
      en: '2027 is a magnet year for one of you (壬 Water meets 丁 Fire in a famous combination) — relationships and commitment get a tailwind.',
      ko: '2027년은 한 사람에게 ‘관계가 끌리는 해’예요(임수와 정화의 丁壬合). 인연과 약속에 순풍이 붑니다.'
    });
    if (fills.similarity >= 0.93) list.push({
      en: 'Similar element profiles — you understand each other’s instincts without lengthy explanations.',
      ko: '닮은 오행 분포 — 설명이 길지 않아도 서로의 본능을 이해해요.'
    });
    if (!list.length) list.push({
      en: 'Steady and low-drama — trust builds quietly, and that is its own form of romance.',
      ko: '잔잔하고 안정적 — 신뢰가 조용히 쌓이는 것 자체가 하나의 낭만이에요.'
    });
    return list.slice(0, 4);
  }

  function redFlags(ctx, dmA, dmB, pA, pB, chartA, chartB, sA, sB, fills) {
    var list = [];
    var stemRel = ctx.stemRel, branchRel = ctx.branchRel;
    if (stemRel === 'clash') list.push({
      en: 'Sharp tongues when stressed — fast words land harder than intended. Agree on a 20-minute pause rule.',
      ko: '예민할 때 날카로워지는 말 — 빠른 말이 의도보다 세게 꽂혀요. 20분 멈춤 규칙을 정해 두세요.'
    });
    if (branchRel === 'clash') list.push({
      en: 'Clashing day branches — small territory disputes (time, tidiness, who called last) can blow up. Talk about the pattern, not the dishes.',
      ko: '일지의 충 — 시간·정리·연락 순서 같은 작은 영역 다툼이 커지기 쉬워요. 설거지 얘기가 아니라 패턴을 이야기하세요.'
    });
    if (branchRel === 'harm') list.push({
      en: 'A minor harm — misunderstandings about money or plans linger if left unsaid. Double-check details.',
      ko: '작은 해 — 돈이나 약속을 둔 오해가 말하지 않으면 남아요. 세부 사항을 한 번 더 확인하세요.'
    });
    if (stemRel === 'control') list.push({
      en: 'A control dynamic — one tends to steer, the other to resist. Make big decisions together or resentment builds.',
      ko: '통제의 역학 — 한쪽이 이끌고 다른 쪽이 맞서기 쉬워요. 큰 결정은 함께 해야 서운함이 쌓이지 않아요.'
    });
    var stA = chartA.elements.strength.label, stB = chartB.elements.strength.label;
    if ((stA === 'strong' && stB === 'gentle') || (stA === 'gentle' && stB === 'strong')) list.push({
      en: 'Energy mismatch — the stronger chart can accidentally overpower the gentler one. Ask before deciding for them.',
      ko: '기운의 온도차 — 강한 쪽이 여린 쪽을 모르게 압도할 수 있어요. 정해 주기 전에 물어보세요.'
    });
    if (stemRel === 'sameElem' || branchRel === 'same') list.push({
      en: 'Too alike in pace — you may both wait for the other to make the first move. Take turns initiating.',
      ko: '너무 닮은 속도 — 둘 다 상대가 먼저 움직이길 기다리기 쉬워요. 먼저 다가가는 일을 번갈아 맡아 보세요.'
    });
    if (fills.forA.length && !fills.forB.length) list.push({
      en: 'One-sided recharge — ' + pA + ' receives a lot of support from ' + pB + '. Make sure ' + pB + ' gets topped up too.',
      ko: '한쪽으로 쏠리는 충전 — ' + josa(dmA.title.ko, 'ga') + ' ' + dmB.title.ko + '에게서 받는 기운이 커요. ' + dmB.title.ko + '도 채워지는 시간을 꼭 만들어 주세요.'
    });
    if (fills.forB.length && !fills.forA.length) list.push({
      en: 'One-sided recharge — ' + pB + ' receives a lot of support from ' + pA + '. Make sure ' + pA + ' gets topped up too.',
      ko: '한쪽으로 쏠리는 충전 — ' + josa(dmB.title.ko, 'ga') + ' ' + dmA.title.ko + '에게서 받는 기운이 커요. ' + dmA.title.ko + '도 채워지는 시간을 꼭 만들어 주세요.'
    });
    if (!list.length) list.push({
      en: 'No major clash in your charts — the real risk is simply busy seasons dimming the spark. Schedule one phone-free evening a week.',
      ko: '사주에 큰 충돌은 없어요. 진짜 위험은 바쁜 계절이 설렘을 흐리는 것뿐 — 일주일에 한 번은 휴대폰 없는 저녁을 정해 두세요.'
    });
    return list.slice(0, 4);
  }

  // ── Main entry ────────────────────────────────────────────────────
  function compute(chartA, chartB) {
    if (!chartA || !chartB) return null;
    var sA = chartA.dayMaster, sB = chartB.dayMaster;
    var bA = chartA.pillars.day.branchIdx, bB = chartB.pillars.day.branchIdx;

    var stemRel = stemRelation(sA, sB);
    var branchRel = branchRelation(bA, bB);
    var fills = elementFills(chartA, chartB);
    var score = computeScore(stemRel, branchRel, fills, fills.similarity, sA, sB, bA, bB);

    var kw = buildKeyword(stemRel, branchRel, fills, sA, sB, bA, bB, sA, sB);
    var summary = buildSummary(stemRel, branchRel, fills, chartA, chartB, kw);
    var points = collectPoints(stemRel, branchRel, fills, chartA, chartB);
    var highlight = points[0];

    var ctx = {
      chartA: chartA, chartB: chartB,
      stemRel: stemRel, branchRel: branchRel, fills: fills
    };

    function person(chart) {
      var s = chart.dayMaster, b = chart.pillars.day.branchIdx;
      return {
        stemIdx: s, branchIdx: b,
        stemHanja: E.STEMS[s], branchHanja: E.BRANCHES[b],
        pinyin: E.STEM_PINYIN[s],
        title: { en: C.stems[s].title.en, ko: C.stems[s].title.ko },
        nick: { en: C.stems[s].name.en, ko: C.stems[s].name.ko },
        element: E.STEM_ELEM[s],
        elementName: elemName(E.STEM_ELEM[s]),
        animal: { en: C.branches[b].animal.en, ko: C.branches[b].animal.ko }
      };
    }

    return {
      score: score,
      band: scoreBand(score),
      keyword: kw.keyword,
      tagline: kw.tagline,
      category: kw.category,
      summary: summary,
      a: person(chartA),
      b: person(chartB),
      relations: {
        stem: stemRel,
        branch: branchRel,
        stemLabel: { en: stemRel, ko: stemRel },
        fillsTotal: fills.total,
        similarity: fills.similarity
      },
      fills: fills,
      highlight: { tag: highlight.tag, text: highlight.text },
      points: points,
      report: buildReport(ctx),
      generatedFor: { a: { stem: sA, branch: bA }, b: { stem: sB, branch: bB } }
    };
  }

  function shareText(result, lang, url) {
    if (!result) return '';
    var lg = lang === 'ko' ? 'ko' : 'en';
    var lines;
    if (lg === 'ko') {
      lines = [
        '💕 인생스포 커플 궁합',
        result.a.title.ko + ' × ' + result.b.title.ko + ' — ' + result.score + '% · ' + result.keyword.ko,
        result.tagline.ko,
        '무료로 우리 궁합 보기: ' + url
      ];
    } else {
      lines = [
        '💕 Insaengspo Couple Compatibility',
        result.a.title.en + ' × ' + result.b.title.en + ' — ' + result.score + '% · ' + result.keyword.en,
        result.tagline.en,
        'Check your free chemistry: ' + url
      ];
    }
    return lines.join('\n');
  }

  var COMPAT = {
    compute: compute,
    shareText: shareText,
    scoreBand: scoreBand,
    stemRelation: stemRelation,
    branchRelation: branchRelation,
    elementFills: elementFills,
    SCORE_MIN: SCORE_MIN,
    SCORE_MAX: SCORE_MAX
  };

  global.CompatEngine = COMPAT;
  if (typeof module !== 'undefined' && module.exports) module.exports = COMPAT;
})(typeof window !== 'undefined' ? window : globalThis);
