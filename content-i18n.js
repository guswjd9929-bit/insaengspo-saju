/*!
 * content-i18n.js — bilingual (EN / KO) copy for Insaengspo
 * All readings are written for reflection & entertainment. No personal data here.
 */
(function (global) {
  'use strict';

  var CONTENT = {
    // ─────────────────────────────────────────────────────────────
    //  UI strings
    // ─────────────────────────────────────────────────────────────
    ui: {
      en: {
        brand: 'INSAENGSPO',
        brandSub: 'Korean Saju · told like a story',
        langName: 'EN',
        heroEyebrow: 'KOREAN SAJU · FOUR PILLARS',
        heroTitle: 'Your birth chart, told like a story.',
        heroSub: 'Enter your birth date and time to see your Four Pillars, your Day Master and a taste of 2027 — free, in your browser, with no account.',
        formTitle: 'Start with your birthday',
        labelDate: 'Birth date',
        yearLabel: 'Year',
        monthLabel: 'Month',
        dayLabel: 'Day',
        labelTime: 'Birth time',
        timeUnknown: 'I don’t know my birth time',
        timeUnknownHint: 'We’ll read the three pillars — year, month and day.',
        labelPlace: 'Birth place',
        tstLabel: 'Solar time adjustment (Recommended)',
        tstHint: 'Not sure? Just leave this on — it matches your birth city\'s real sun time for better accuracy.',
        dstLabel: 'Born during daylight saving time',
        dstHint: 'Check this if the clocks were set forward (+1 hour) on your birth date.',
        cta: 'Reveal my chart',
        ctaNote: 'Free · No sign-up · Nothing leaves your device',

        // ── v1.8.0: Gender + 10-year luck cycles + Check another chart ──
        labelGender: 'Gender (optional)',
        genderFemale: 'Female',
        genderMale: 'Male',
        genderNone: 'Prefer not to say',
        genderHint: 'Sets the direction of your 10-year luck cycle.',
        clearForm: 'Clear',
        checkAnother: 'Check another chart',
        recentView: 'View last reading',
        recentDelete: 'Delete saved record',
        recentDeleted: 'Saved record deleted',
        recentDmSuffix: 'Day Master',
        dwEyebrow: '10-YEAR LUCK CYCLE · 대운',
        dwTitle: 'Your 10-Year Luck Cycles',
        dwNote: 'The direction comes from your birth year’s yin/yang and gender. The starting age counts days from birth to the nearest solar term (3 days = 1 year).',
        dwGenderNote: 'Select gender for exact 10-year cycle direction',
        dwNow: 'NOW',
        dwFrom: 'from age',
        dwStarts: 'starts',
        compatOwnGender: 'My gender',
        compatPartnerGender: 'Their gender (optional)',
        errDate: 'Please choose your birth date.',
        errRange: 'This preview supports birth years 1920–2035.',
        errTime: 'Please choose a birth time, or tick “I don’t know my birth time”.',
        edit: 'Edit birth details',
        resultEyebrow: 'YOUR KOREAN SAJU',
        resultTitle: 'Your Four Pillars',
        born: 'Born',
        bornUnknown: 'time unknown',
        pillarsTitle: 'Your Chart',
        pillarsSub: 'FOUR PILLARS · SAJU',
        showHanja: 'Show Hanja',
        pillarYear: 'Year',
        pillarMonth: 'Month',
        pillarDay: 'Day',
        pillarHour: 'Hour',
        you: 'YOU',
        unknownTimeCell: 'Unknown',
        unknownTimeNote: 'Birth time unknown — reading three pillars.',
        trueSolar: 'True solar time',
        clockTime: 'clock time',
        elementsTitle: 'Five Element Balance',
        elementsSub: 'ELEMENT DISTRIBUTION · 오행',
        surface: 'chars',
        weightedNote: 'Bars use weighted hidden stems (main 1.5 · middle 0.5 · residual 0.3).',
        dominant: 'Strongest',
        weakest: 'Quietest',
        strengthLabel: 'Day Master strength',
        strengthStrong: 'Rooted · strong',
        strengthBalanced: 'Balanced',
        strengthGentle: 'Yielding · gentle',
        missingLabel: 'Not in your surface chart',
        dmEyebrow: 'YOUR DAY MASTER · 일간',
        dmTitle: 'Who you are at your core',
        dmStrengths: 'Strengths',
        dmLove: 'In love',
        dmWork: 'At work',
        dmShadow: 'Shadow side',
        dmBalance: 'Balance tip',
        y2027Eyebrow: '2027 · RED FIRE GOAT · 정미년',
        y2027Title: 'A taste of your 2027',
        y2027Starts: 'The Fire Goat year begins Feb 4, 2027 at 10:46 KST (Lichun).',
        y2027Keyword: 'Your 2027 keyword',
        y2027Sky: 'Heaven',
        y2027Earth: 'Earth',
        y2027Relation: '2027 Goat meets your Day branch',
        y2027LockedTitle: '12-month 2027 guide',
        y2027LockedDesc: 'Month-by-month Push · Act · Hold map, built from your Day Master and the 12 month pillars of 2027.',
        unlockBtn: 'Unlock full forecast — $4.99',
        haveKey: 'Have a license key?',
        unlocked: 'Unlocked',
        unlockedNote: 'Thanks for supporting Insaengspo. Here is your 2027 month map.',
        monthNote: 'Month pillars follow 2027’s solar-term boundaries (KASI). “Push” months favour action and visibility; “Act” months favour building and reaching out; “Hold” months favour learning, rest and repair.',
        todayEyebrow: 'TODAY’S ONE LINE',
        todayTitle: 'Today’s energy for you',
        todayFor: 'For your Day Master',
        shareEyebrow: 'SHARE CARD · 9:16',
        shareTitle: 'Your story-card for Stories & TikTok',
        shareSub: 'A 1080 × 1920 PNG, generated on your device. No watermark tricks — just Insaengspo.',
        downloadPng: 'Download story card',
        copyLink: 'Copy link',
        shareNative: 'Share',
        linkCopied: 'Link copied',
        cardReady: 'Rendered on your device',
        shopEyebrow: 'READINGS · NO SUBSCRIPTION',
        shopTitle: 'Go deeper — pay once',
        shopSub: 'One reading, one payment. No subscription, no auto-renew, no account.',
        launchPrice: 'launch',
        regPrice: 'reg.',
        bestValue: 'BEST VALUE',
        getBtn: 'Get',
        haveKeyLink: 'Have a license key? Unlock here',
        rulesTitle: 'How we calculate (and what we don’t store)',
        rule1: 'Year pillar changes at Lichun (solar longitude 315°) — not on January 1.',
        rule2: 'Month pillar changes at the 12 major solar terms (절기), computed from solar longitude to the minute (1920–2035).',
        rule3: 'Day pillar comes from the Julian Day Number, anchored so 2000-01-01 is 戊午 (Wu-Wu).',
        rule4: 'Hour pillars are 2-hour branches; the Zi hour starts at 23:00, and at 23:00 the day pillar rolls over to the next day.',
        rule5: 'True solar time (optional) = clock time + 4 minutes per degree of longitude from the standard meridian + equation of time. Applied to the hour pillar only.',
        rule6: 'Gregorian (solar) calendar dates only. Historical daylight-saving rules are not applied automatically — tick the DST box if needed.',
        rule7: 'Your birth data is calculated in this browser and never sent anywhere. Nothing is stored on a server.',
        privacyTitle: 'Private by design',
        privacyLine: 'Local calculation · no account · no tracking cookies · no birth data sent.',
        aiLine: 'Readings are traditional manseoryeok-based interpretations, AI-assisted and edited by Insaengspo.',
        disclaimerTitle: 'A friendly disclaimer',
        disclaimer: 'For reflection and entertainment purposes only. Not medical, legal, or financial advice.',
        disclaimerKo: '이 앱은 자기 성찰과 오락 목적의 안내이며, 의료·법률·재무 조언이 아닙니다.',
        footerRights: 'Insaengspo · Korean Saju',
        modalKeyTitle: 'Have a license key?',
        modalKeyDesc: 'Purchased on Gumroad? Your license key is in your receipt email. Paste it below to unlock the 2027 forecast on this device.',
        modalKeyPlaceholder: 'License key',
        modalKeyBtn: 'Verify & unlock',
        modalKeyDemoNote: 'Preview build: the Gumroad verification server isn’t connected yet.',
        modalKeyErrEmpty: 'Please enter your license key.',
        modalKeyErrInvalid: 'That key could not be verified. Check your receipt email and try again.',
        modalKeyErrRefunded: 'This license has been refunded or charged back and can’t be used.',
        modalKeyErrNetwork: 'Couldn’t reach the verification server. Please try again in a moment.',
        modalKeyStep1: 'Copy the license key from your Gumroad receipt or purchase page.',
        modalKeyStep2: 'Paste it here and tap “Verify & unlock” — your 2027 guide opens right away.',
        modalKeyPaste: 'Paste',
        modalKeyPasteEmpty: 'Your clipboard is empty. Long-press the box to paste your key.',
        modalKeyPasteDenied: 'Clipboard access is blocked here. Long-press the box (or Ctrl/⌘+V) to paste your key.',
        modalKeyUrlErrInvalid: 'The key in your link couldn’t be verified. Check your Gumroad receipt and paste the key below.',
        unlockWelcome: 'Welcome! Your 2027 12-month guide is unlocked on this device.',
        autoKeyOkToast: 'License verified — welcome! Your 2027 guide is unlocked.',
        modalKeyOk: 'License verified — 2027 forecast unlocked.',
        modalDemoTitle: 'Checkout link not connected yet',
        modalDemoDesc: 'This is the preview build of the Insaengspo web app. Once Gumroad product links are added to config.js, this button opens the real Gumroad checkout.',
        modalDemoKeyLabel: 'Demo key',
        modalDemoUseBtn: 'Use demo key',
        modalClose: 'Got it',
        close: 'Close',
        modalTitle: 'Unlock',
        artEyebrow: 'CUSTOM SAJU ART · 3-PACK · +$4.99',
        artTitle: 'Your chart, as art.',
        artSub: 'A natal portrait, an element-balance artwork and a 2027 talisman — three pieces made for your chart. Real Insaengspo samples below: tap any card to see it full size.',
        artSamplesLabel: 'Real samples',
        artSetEditorial: 'Warm Editorial',
        artSetMystic: 'Deep Mystic',
        artSampleWord: 'Sample',
        artSampleNote: 'Actual Insaengspo artwork from past readings. Yours is painted fresh from your chart in the style and format you pick below.',
        artZoom: 'View large',
        artCard1Title: 'Natal Portrait',
        artCard1Desc: 'You as your Day Master.',
        artCard1Long: 'Your natal chart’s portrait — your Day Master’s element, season and aura, painted as a portrait you can keep.',
        artCard2Title: 'Element Balance',
        artCard2Desc: 'Art for your missing element.',
        artCard2Long: 'A calming artwork built around the element your chart needs most — a visual lucky charm for your screen.',
        artCard3Title: '2027 Talisman',
        artCard3Desc: '2027 Red Fire Goat talisman.',
        artCard3Long: 'A Red Fire Goat (2027) talisman — set it as your lock screen or print it for your desk as a quiet lucky charm.',
        artStyleLabel: 'Art style',
        artStyleWatercolor: 'East-Asian Watercolor',
        artStyleWatercolorDesc: 'Soft washes, paper warmth and ink-brush calm.',
        artStyleMystic: 'Mystic Cinematic',
        artStyleMysticDesc: 'Deep cosmos, dramatic light, fantasy-film mood.',
        artStyleGold: 'Minimal Gold',
        artStyleGoldDesc: 'Deep navy with fine gold linework — quiet and regal.',
        artFormatLabel: 'Format',
        artFormatWallpaper: 'Phone Wallpaper',
        artFormatAvatar: 'Profile / Avatar',
        artFormatPoster: 'Print Poster',
        artSummaryLabel: 'Your selection',
        artSummaryDm: 'Day Master',
        artSummaryNoDm: 'Day Master fills in after your chart',
        artOrderBtn: 'Order Custom 3-Pack — $4.99',
        artOrderNote: 'Add-on to any reading · 3 high-resolution images · made for your chart',
        artLightboxPrev: '‹ Prev',
        artLightboxNext: 'Next ›',
        artOrderEyebrow: 'CUSTOM SAJU ART · 3-PACK',
        artOrderTitle: 'Your Custom Saju Art 3-Pack',
        artOrderDesc: 'Here is the brief your order will carry. Nothing has been charged — this preview build is not connected to checkout yet.',
        artOrderItemLabel: 'Item',
        artOrderItemValue: 'Custom Saju Art 3-Pack (+$4.99)',
        artOrderDmLabel: 'Day Master',
        artOrderDmUnknown: 'Auto — from your chart',
        artOrderPiecesLabel: 'Includes',
        artOrderTotalLabel: 'Total',
        artOrderDemoNote: 'When Gumroad is connected (config.js → gumroad.art), this button opens checkout with your style, format and Day Master in the link, and copies the summary to your clipboard.',
        artCopyBtn: 'Copy order summary',
        artCopyDone: 'Order summary copied',
        artCopyTitle: 'Insaengspo — Custom Saju Art 3-Pack (+$4.99)',
        artCopyDisclaimer: 'For reflection & entertainment purposes only.',

        // ── Couple Compatibility (v1.7.0) ──
        homeQuickCompat: 'Couple Compatibility',
        homeQuickCompatSub: 'Add their birthday — see your chemistry score',
        homeQuickHint: 'Enter your birthday first — then your couple compatibility is one tap away.',
        compatEyebrow: 'COUPLE COMPATIBILITY · 궁합',
        compatTitle: 'Couple Compatibility',
        compatSub: 'Add your person’s birthday — partner, crush, spouse or friend. You’ll see your five-element chemistry score and one free highlight, privately in your browser.',
        compatMeLabel: 'My Day Master',
        compatMeNone: 'Enter your birthday first, then come back here.',
        compatPartnerLabel: 'Their birthday (year · month · day)',
        compatPartnerTime: 'Their birth time (optional)',
        compatTimeUnknown: 'I don’t know their birth time',
        compatTimeUnknownHint: 'We’ll use the three pillars — year, month and day. Day Master and chemistry stay accurate.',
        compatCta: 'See our compatibility',
        compatPrivacy: 'Private · nothing leaves your device · for reflection & entertainment',
        compatErrDate: 'Please choose their birth date.',
        compatErrTime: 'Please choose their birth time, or tick “I don’t know their birth time”.',
        compatErrRange: 'This preview supports birth years 1920–2035.',
        compatErrOwn: 'Enter your own birthday first, then try again.',
        compatScoreLabel: 'Five-element chemistry',
        compatShareBtn: 'Share result',
        compatShareToast: 'Share text copied — birth dates are not included',
        compatLockedTitle: 'The full couple reading',
        compatLockedDesc: 'Four chapters built from both charts — how you communicate and argue, your 2027 timing, the elements you fill for each other, and the green/red flags that decide longevity.',
        compatUnlockBtn: 'Unlock full compatibility — $7.99',
        compatUnlockNote: 'One-time payment · no subscription · instant unlock on this device',
        compatHaveKey: 'Have a license key? Unlock here',
        compatWelcome: 'Welcome! Your full couple reading is unlocked on this device.',
        compatKeyOkToast: 'License verified — full couple reading unlocked.',
        compatAutoKeyOkToast: 'License verified — welcome! Your couple reading is unlocked.',
        compatDisclaimer: 'For reflection & entertainment purposes only — not medical, legal, or financial advice.',
        modalCompatTitle: 'Have a compatibility license key?',
        modalCompatStep1: 'Copy the license key from your Gumroad receipt or purchase page.',
        modalCompatStep2: 'Paste it here and tap “Verify & unlock” — the full couple reading opens right away.',
        modalKeyErrWrongProduct: 'That key is for the 2027 forecast — it was applied there. For the Compatibility report, use the key from its own Gumroad receipt.',
        modalKeyErrWrongProduct2: 'That key is for the Compatibility report — it was applied there. The 2027 forecast needs its own key.',
        products: {
          forecast: {
            title: '2027 Red Fire Goat Forecast',
            desc: 'A 12-month Push · Act · Hold guide for your Day Master, with the 2027 month pillars and the themes of each month.'
          },
          story: {
            title: 'Full Saju Life Story',
            desc: 'Your Day Master, strengths, love, work, money and 10-year luck cycles — told as an easy-to-read story.'
          },
          art: {
            title: 'Custom Saju Art 3-Pack',
            desc: 'Your chart’s portrait, a lucky-element artwork and a 2027 talisman — three phone-ready images, made for your chart.'
          },
          bundle: {
            title: 'Complete Bundle',
            desc: 'Everything: the 2027 Forecast, the Full Life Story and the Custom Saju Art 3-Pack. One payment.'
          }
        },
        productCta: 'Get',
        productCtaAdd: 'Add',
        demo: 'Demo',
        shareTitleText: 'My Korean Saju — Insaengspo',
        shareText: 'Your Korean birth chart, told like a story. Find your Day Master free:'
      },
      ko: {
        brand: '인생스포',
        brandSub: '한국 사주 · 이야기로 읽다',
        langName: '한',
        heroEyebrow: 'KOREAN SAJU · 사주 원국',
        heroTitle: '한자 없이 읽는, 내 사주 이야기.',
        heroSub: '생년월일시를 넣으면 사주 네 기둥과 일간, 2027 정미년 맛보기까지 바로 보여 드려요. 가입 없이, 브라우저 안에서 무료로.',
        formTitle: '생일부터 알려 주세요',
        labelDate: '생년월일',
        yearLabel: '년',
        monthLabel: '월',
        dayLabel: '일',
        labelTime: '태어난 시각',
        timeUnknown: '태어난 시각을 몰라요',
        timeUnknownHint: '년·월·일 세 기둥만으로 읽어 드려요.',
        labelPlace: '출생지',
        tstLabel: '진태양시 보정 (추천)',
        tstHint: '잘 모르시면 그대로 두세요! 태어난 도시의 실제 해 시각에 맞춰 더 정확하게 계산해요.',
        dstLabel: '서머타임 기간에 태어났어요',
        dstHint: '출생일이 일광절약시간(시계 +1시간)이던 해라면 체크해 주세요.',
        cta: '내 사주 보기',
        ctaNote: '무료 · 가입 없음 · 데이터는 기기 밖으로 나가지 않아요',

        // ── v1.8.0: 성별 + 10년 대운 + 다른 사람 사주 보기 ──
        labelGender: '성별 (선택)',
        genderFemale: '여성',
        genderMale: '남성',
        genderNone: '선택 안 함',
        genderHint: '성별을 고르면 대운(10년 운) 순행·역행 방향이 정확해져요.',
        clearForm: '초기화',
        checkAnother: '다른 사람 사주 보기',
        recentView: '최근 내 사주 다시 보기',
        recentDelete: '저장 기록 삭제',
        recentDeleted: '저장 기록을 삭제했어요',
        recentDmSuffix: '일간',
        dwEyebrow: '10-YEAR LUCK CYCLE · 대운',
        dwTitle: '10년 대운의 흐름',
        dwNote: '대운 방향은 태어난 해의 음양과 성별로 정해져요. 시작 나이는 출생부터 가장 가까운 절기까지의 날짜로 계산해요(3일 = 1년).',
        dwGenderNote: '대운 방향은 성별 선택 시 정확히 계산돼요',
        dwNow: '지금',
        dwFrom: '부터',
        dwStarts: '시작',
        compatOwnGender: '내 성별',
        compatPartnerGender: '상대 성별 (선택)',
        errDate: '생년월일을 선택해 주세요.',
        errRange: '이 미리보기는 1920~2035년 출생까지 지원해요.',
        errTime: '태어난 시각을 고르거나, ‘태어난 시각을 몰라요’를 체크해 주세요.',
        edit: '출생 정보 수정',
        resultEyebrow: '나의 한국 사주 · YOUR SAJU',
        resultTitle: '내 사주 네 기둥',
        born: '출생',
        bornUnknown: '시각 모름',
        pillarsTitle: '내 사주 네 기둥',
        pillarsSub: '사주 원국 · FOUR PILLARS',
        showHanja: '한자 보기',
        pillarYear: '년주',
        pillarMonth: '월주',
        pillarDay: '일주',
        pillarHour: '시주',
        you: '나',
        unknownTimeCell: '모름',
        unknownTimeNote: '태어난 시각을 모르는 경우 세 기둥으로 읽어요.',
        trueSolar: '진태양시',
        clockTime: '시계 시각',
        elementsTitle: '오행 밸런스',
        elementsSub: '오행 분포 · ELEMENTS',
        surface: '글자 수',
        weightedNote: '막대는 지장간 가중치(본기 1.5 · 중기 0.5 · 여기 0.3)를 반영했어요.',
        dominant: '가장 강한 기운',
        weakest: '가장 잦아든 기운',
        strengthLabel: '일간의 힘',
        strengthStrong: '뿌리 깊은 강함',
        strengthBalanced: '균형',
        strengthGentle: '유연한 여림',
        missingLabel: '겉으로는 없는 기운',
        dmEyebrow: 'YOUR DAY MASTER · 일간',
        dmTitle: '내 안의 본질',
        dmStrengths: '강점',
        dmLove: '연애할 때',
        dmWork: '일할 때',
        dmShadow: '그림자',
        dmBalance: '이렇게 균형을 잡아요',
        y2027Eyebrow: '2027 · RED FIRE GOAT · 정미년',
        y2027Title: '2027년 맛보기',
        y2027Starts: '정미년은 2027년 2월 4일 10시 46분(KST) 입춘부터 시작돼요.',
        y2027Keyword: '나의 2027 키워드',
        y2027Sky: '하늘의 기운',
        y2027Earth: '땅의 기운',
        y2027Relation: '2027 양(未)과 내 일지의 관계',
        y2027LockedTitle: '2027 12개월 가이드 — 풀 리포트에 담겨 있어요',
        y2027LockedDesc: '일간과 2027년 12개 월건으로 만든, 달마다의 밀어붙이기 · 행동 · 충전 지도. 2027 정미년 풀 리포트(19,900원)에 통째로 담겨요.',
        unlockBtn: '2027 풀 리포트 카톡으로 신청 — 19,900원',
        haveKey: '라이선스 키(해외 구매)로 잠금 해제',
        unlocked: '잠금 해제됨',
        unlockedNote: '인생스포를 응원해 주셔서 감사해요. 2027년 월별 지도가 열렸어요.',
        monthNote: '월건은 2027년 절기 경계(KASI)를 따랐어요. ‘밀어붙이기’ 달은 실행과 노출에, ‘행동’ 달은 만들고 손 내밀기에, ‘충전’ 달은 배움·휴식·정비에 좋아요.',
        todayEyebrow: 'TODAY’S ONE LINE · 오늘의 한 줄',
        todayTitle: '오늘의 기운',
        todayFor: '나의 일간 기준',
        shareEyebrow: 'SHARE CARD · 9:16',
        shareTitle: '스토리 · 틱톡용 카드 한 장',
        shareSub: '기기에서 바로 그리는 1080 × 1920 PNG. 워터마크는 인생스포뿐이에요.',
        downloadPng: '카드 이미지 저장',
        copyLink: '링크 복사',
        shareNative: '공유하기',
        linkCopied: '링크를 복사했어요',
        cardReady: '기기에서 렌더링했어요',
        shopEyebrow: '인생스포 · 카톡 1:1 직판',
        shopTitle: '더 깊이 보고 싶다면 — 카톡으로 바로 신청',
        shopSub: '2027 맛보기 9,900원부터. 카톡 1:1로 안내하고 계좌이체(수수료 0%)로 결제해요. 구독도, 자동 결제도, 계정도 없어요.',
        launchPrice: '런칭가',
        regPrice: '정가',
        bestValue: '주력 · 인기',
        getBtn: '구매하기',
        haveKeyLink: '해외 구매 라이선스 키가 있으신가요? 여기서 잠금 해제',
        rulesTitle: '계산 방식과 저장하지 않는 것들',
        rule1: '년주는 1월 1일이 아니라 입춘(태양 황경 315°)에서 바뀌어요.',
        rule2: '월주는 12절기(節氣) 경계에서 바뀌고, 태양 황경으로 분 단위까지 계산해요(1920~2035년).',
        rule3: '일주는 율리우스일에서 계산하며, 2000-01-01이 戊午가 되도록 기준을 잡았어요.',
        rule4: '시주는 두 시간 간격으로 나뉘고, 자시는 23시에 시작해요. 23시가 넘으면 일주도 다음 날로 넘어가요.',
        rule5: '진태양시(선택) = 시계 시각 + 표준 자오선과의 경도 차이 1도당 4분 + 균시차. 시주에만 적용해요.',
        rule6: '입력은 양력(그레고리력) 날짜만 지원해요. 과거 서머타임은 자동으로 적용되지 않으니 필요하면 체크해 주세요.',
        rule7: '출생 정보는 이 브라우저 안에서만 계산되고 어디에도 전송되지 않아요. 서버에 저장하지 않아요.',
        privacyTitle: '처음부터 사적인 앱',
        privacyLine: '기기 내 계산 · 계정 없음 · 추적 쿠키 없음 · 출생 정보 전송 없음.',
        aiLine: '해석은 만세력 기반의 전통적 풀이를 바탕으로 AI의 도움을 받아 인생스포가 검수·편집합니다.',
        disclaimerTitle: '알아 두실 점',
        disclaimer: '이 앱은 자기 성찰과 오락 목적의 안내이며, 의료·법률·재무 조언이 아닙니다.',
        disclaimerKo: '',
        footerRights: '인생스포 · Korean Saju',
        modalKeyTitle: '라이선스 키가 있으신가요?',
        modalKeyDesc: 'Gumroad에서 구매하셨다면 영수증 메일에 라이선스 키가 있어요. 아래에 붙여넣으면 이 기기에서 2027년 풀 리포트가 열려요.',
        modalKeyPlaceholder: '라이선스 키',
        modalKeyBtn: '확인하고 잠금 해제',
        modalKeyDemoNote: '미리보기 빌드: 아직 Gumroad 검증 서버가 연결되지 않았어요.',
        modalKeyErrEmpty: '라이선스 키를 입력해 주세요.',
        modalKeyErrInvalid: '키를 확인하지 못했어요. 영수증 메일을 다시 확인해 주세요.',
        modalKeyErrRefunded: '환불 또는 결제 취소된 라이선스라 사용할 수 없어요.',
        modalKeyErrNetwork: '검증 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.',
        modalKeyStep1: 'Gumroad 영수증이나 구매 화면에서 라이선스 키를 복사하세요.',
        modalKeyStep2: '아래에 붙여넣고 ‘확인하고 잠금 해제’를 누르면 2027 가이드가 바로 열려요.',
        modalKeyPaste: '붙여넣기',
        modalKeyPasteEmpty: '클립보드가 비어 있어요. 입력창을 길게 눌러 키를 붙여넣어 주세요.',
        modalKeyPasteDenied: '여기서는 클립보드 접근이 막혀 있어요. 입력창을 길게 누르거나 Ctrl/⌘+V로 붙여넣어 주세요.',
        modalKeyUrlErrInvalid: '링크에 담긴 키를 확인하지 못했어요. Gumroad 영수증의 키를 아래에 붙여넣어 주세요.',
        unlockWelcome: '환영해요! 이 기기에서 2027 12개월 가이드가 열렸어요.',
        autoKeyOkToast: '라이선스 확인 완료 — 환영해요! 2027 가이드가 열렸어요.',
        modalKeyOk: '라이선스 확인 완료 — 2027 리포트 잠금이 해제됐어요.',
        modalDemoTitle: '아직 결제 링크가 연결되지 않았어요',
        modalDemoDesc: '지금은 인생스포 웹앱 미리보기 빌드예요. config.js에 Gumroad 상품 주소를 넣으면 이 버튼이 실제 Gumroad 결제 페이지로 연결돼요.',
        modalDemoKeyLabel: '데모 키',
        modalDemoUseBtn: '데모 키 사용하기',
        modalClose: '알겠어요',
        close: '닫기',
        modalTitle: '잠금 해제',
        // ── Korean direct-sales track (KO mode only) ──
        koConvertEyebrow: '원클릭 신청',
        koConvertTitle: '내 정보를 복사해 카톡에 붙여넣으면 끝',
        koConvertDesc: '생년월일시 · 진태양시 보정 여부 · 일간 · 사주 원국 한 줄이 자동으로 담겨요. 1:1 카톡 오픈채팅에 붙여넣으면 상담과 입금 안내가 바로 이어져요.',
        koPreviewLabel: '이 내용이 복사돼요',
        koPreviewNoChart: '생년월일시 · 일간 · 사주 원국은 사주를 보면 자동으로 담겨요.',
        koCopyBtn: '내 정보 복사하기',
        koCopiedToast: '내 정보를 복사했어요 — 카톡에 붙여넣어 주세요',
        koKakaoBtn: '카톡 1:1 오픈채팅 바로 열기',
        koApplyLink: '상세 안내·신청서 보기',
        koAppliedToast: '{name} 신청 문구를 복사했어요 — 카톡에 붙여넣어 주세요',
        koNoteFee: '수수료 0% — 카톡 1:1 상담 후 계좌이체로 결제해요. 구독·자동 결제 없음',
        koNotePrivacy: '개인정보 최소 수집 — 생년월일시·출생지·질문만 받고, 리포트 발송 후 안전하게 파기해요',
        koNoteAi: 'AI 보조 고지 — 만세력 기반 풀이를 AI가 돕고, 인생스포가 직접 검수·편집해요',
        // ── Marpple Shop goods banner (KO mode only, v1.6.1) ──
        koGoodsLabel: '인생스포 굿즈',
        koGoodsTitle: '내 기운 채우는 부적 굿즈',
        koGoodsDesc: '황금 등불·노리개 부적 폰케이스, 아크릴 키링, 포스터',
        koGoodsBtn: '마플샵 구경하기',
        koTstOn: '적용',
        koTstOff: '미적용',
        koTstUnknown: '시각 모름 — 년·월·일 세 기둥으로 계산',
        koPickPrefix: '상품',
        koArtLabel: '사주 아트 3종',
        artEyebrow: 'CUSTOM SAJU ART · 3종 세트 · +5,000원',
        artTitle: '내 사주를, 그림으로.',
        artSub: '원국 초상화, 개운 아트, 2027 부적 — 내 사주에 맞춰 그리는 3장. 실제 인생스포 사주아트 샘플을 넣었어요. 카드를 탭하면 크게 볼 수 있어요.',
        artSamplesLabel: '실제 샘플',
        artSetEditorial: '수채 에디토리얼',
        artSetMystic: '딥 미스틱',
        artSampleWord: '샘플',
        artSampleNote: '지난 리딩에서 만든 실제 인생스포 사주아트예요. 내 작품은 아래에서 고른 화풍과 용도로 내 사주에 맞춰 새로 그려 드려요.',
        artZoom: '크게 보기',
        artCard1Title: '원국 초상화',
        artCard1Desc: '내 일간을 초상화로.',
        artCard1Long: '일간의 오행과 계절, 기운을 한 인물의 초상화로 담았어요. 내 사주 원국을 대표하는 그림이에요.',
        artCard2Title: '개운 아트',
        artCard2Desc: '부족한 오행을 채우는 그림.',
        artCard2Long: '부족한 오행을 채워 균형을 맞춰 주는 기운을 그림으로 담았어요. 화면 속 개운 아이템이에요.',
        artCard3Title: '2027 부적',
        artCard3Desc: '2027 정미년 부적.',
        artCard3Long: '2027 정미년의 기운을 담은 부적이에요. 폰 배경화면으로 두거나 인화해서 책상 위에 두기 좋아요.',
        artStyleLabel: '화풍',
        artStyleWatercolor: '동양 수채',
        artStyleWatercolorDesc: '부드러운 수채 번짐과 종이 질감, 담백한 동양 감성.',
        artStyleMystic: '몽환 시네마틱',
        artStyleMysticDesc: '깊은 우주와 극적인 빛, 판타지 영화 같은 분위기.',
        artStyleGold: '미니멀 골드',
        artStyleGoldDesc: '짙은 남색 위 섬세한 금선 — 절제된 고급스러움.',
        artFormatLabel: '용도',
        artFormatWallpaper: '폰 배경화면',
        artFormatAvatar: '프로필 아바타',
        artFormatPoster: '인화 포스터',
        artSummaryLabel: '선택 요약',
        artSummaryDm: '일간',
        artSummaryNoDm: '사주를 보면 일간이 자동 반영돼요',
        artOrderBtn: '이 화풍·용도로 아트 옵션 신청하기 · +5,000원',
        artOrderNote: '리딩에 추가 가능 · 고해상도 3장(원본+카드형 6장) · 내 사주에 맞춰 제작',
        artLightboxPrev: '‹ 이전',
        artLightboxNext: '다음 ›',
        artOrderEyebrow: 'CUSTOM SAJU ART · 3종 세트',
        artOrderTitle: '나만의 사주 아트 3종 세트',
        artOrderDesc: '주문에 담길 내용을 먼저 확인해 주세요. 아직 결제는 이뤄지지 않았어요 — 미리보기 빌드에는 결제가 연결되어 있지 않아요.',
        artOrderItemLabel: '상품',
        artOrderItemValue: '나만의 사주 아트 3종 세트 (+5,000원)',
        artOrderDmLabel: '일간',
        artOrderDmUnknown: '자동 — 내 사주 기준',
        artOrderPiecesLabel: '구성',
        artOrderTotalLabel: '합계',
        artOrderDemoNote: 'Gumroad가 연결되면(config.js → gumroad.art) 이 버튼이 선택한 화풍·용도·일간을 링크에 담아 결제 페이지를 열고, 요약을 클립보드에 복사해요.',
        artCopyBtn: '주문 요약 복사',
        artCopyDone: '주문 요약을 복사했어요',
        artCopyTitle: '인생스포 — 나만의 사주 아트 3종 세트 (+5,000원)',
        artCopyDisclaimer: '자기 성찰과 오락 목적의 안내이며 의료·법률·재무 조언이 아닙니다.',

        // ── Couple Compatibility (v1.7.0) ──
        homeQuickCompat: '커플 궁합',
        homeQuickCompatSub: '상대 생일만 넣고 케미 점수 보기',
        homeQuickHint: '먼저 내 생년월일을 입력하면, 한 번에 커플 궁합을 볼 수 있어요.',
        compatEyebrow: 'COUPLE COMPATIBILITY · 궁합',
        compatTitle: '커플 궁합',
        compatSub: '상대(연인·썸·배우자·친구)의 생년월일만 넣으면 두 사람의 오행 케미 점수와 무료 포인트 한 가지를 바로 보여 드려요. 입력한 정보는 기기 밖으로 나가지 않아요.',
        compatMeLabel: '내 일간',
        compatMeNone: '내 생년월일을 먼저 입력한 뒤 다시 와 주세요.',
        compatPartnerLabel: '상대 생년월일 (년 · 월 · 일)',
        compatPartnerTime: '상대 출생 시각 (선택)',
        compatTimeUnknown: '상대 출생 시각은 몰라요',
        compatTimeUnknownHint: '년·월·일 세 기둥으로 계산해요. 일간과 케미 점수는 그대로 정확해요.',
        compatCta: '우리 궁합 보기',
        compatPrivacy: '입력값은 기기 안에서만 계산돼요 · 자기 성찰과 오락 목적',
        compatErrDate: '상대 생년월일을 선택해 주세요.',
        compatErrTime: '상대 출생 시각을 입력하거나 ‘상대 출생 시각은 몰라요’를 체크해 주세요.',
        compatErrRange: '이 미리보기는 1920–2035년생까지 지원해요.',
        compatErrOwn: '내 생년월일을 먼저 입력한 뒤 다시 시도해 주세요.',
        compatScoreLabel: '오행 케미 점수',
        compatShareBtn: '결과 문구 복사',
        compatShareToast: '공유 문구를 복사했어요 — 생년월일은 담기지 않아요',
        compatLockedTitle: '커플 궁합 풀 리포트',
        compatLockedDesc: '두 사람의 사주로 만든 네 챕터 — 소통·케미 패턴, 2027년 연애 타이밍, 서로 채워 주는 오행과 균형 팁, 오래가는 관계의 그린·레드 플래그.',
        compatKoProduct: '커플 궁합 리포트 · 약 8~10쪽 PDF',
        compatKoPrice: '14,900원',
        compatKoApplyBtn: '이 내용으로 카톡 신청하기 · 14,900원',
        compatKoCopyBtn: '두 사람 정보 복사하기',
        compatKoKakaoBtn: '카톡 1:1 오픈채팅 바로 열기',
        compatKoCopiedToast: '두 사람 정보를 복사했어요 — 카톡에 붙여넣어 주세요',
        compatKoAppliedToast: '커플 궁합 리포트 신청 문구를 복사했어요 — 카톡에 붙여넣어 주세요',
        compatKoNoteFee: '수수료 0% — 카톡 1:1 상담 후 계좌이체로 결제해요. 구독·자동 결제 없음',
        compatKoNoteAi: 'AI 보조 고지 — 만세력 기반 풀이를 AI가 돕고, 인생스포가 직접 검수·편집해요',
        compatKoPreviewLabel: '이 내용이 복사돼요',
        compatHaveKey: '라이선스 키(해외 구매)가 있으신가요? 여기서 잠금 해제',
        compatWelcome: '환영해요! 이 기기에서 커플 궁합 풀 리포트가 열렸어요.',
        compatKeyOkToast: '라이선스 확인 완료 — 커플 궁합 풀 리포트가 열렸어요.',
        compatAutoKeyOkToast: '라이선스 확인 완료 — 환영해요! 커플 궁합 리포트가 열렸어요.',
        compatDisclaimer: '자기 성찰과 오락 목적의 안내이며 의료·법률·재무 조언이 아닙니다.',
        modalCompatTitle: '커플 궁합 라이선스 키가 있으신가요?',
        modalCompatStep1: 'Gumroad 영수증 또는 구매 페이지에서 라이선스 키를 복사하세요.',
        modalCompatStep2: '여기에 붙여넣고 ‘확인하고 잠금 해제’를 누르면 커플 궁합 풀 리포트가 바로 열려요.',
        modalKeyErrWrongProduct: '이 키는 2027 리포트용이에요 — 2027 리포트에 적용했어요. 커플 궁합은 별도의 Gumroad 영수증에 있는 키로 열 수 있어요.',
        modalKeyErrWrongProduct2: '이 키는 커플 궁합용이에요 — 커플 궁합 리포트에 적용했어요. 2027 리포트에는 그쪽 키가 따로 필요합니다.',
        products: {
          forecast: {
            title: '2027 정미년 총운 리포트',
            desc: '일간과 2027년 월건으로 만든 12개월 밀어붙이기 · 행동 · 충전 가이드와 달마다의 주제.'
          },
          story: {
            title: '평생사주 풀 스토리',
            desc: '일간, 강점, 연애, 일, 재물, 10년 대운의 흐름을 쉽게 읽히는 이야기로 담았어요.'
          },
          art: {
            title: '나만의 사주 아트 3종 세트',
            desc: '원국 본캐 초상화, 개운 그림, 2027 부적 — 내 사주에 맞춰 만든 폰 배경용 이미지 3장.'
          },
          bundle: {
            title: '컴플리트 번들',
            desc: '2027 총운 리포트 + 평생사주 풀 스토리 + 사주 아트 3종을 한 번에. 결제 한 번.'
          }
        },
        productCta: '구매',
        productCtaAdd: '함께 담기',
        demo: '데모',
        shareTitleText: '내 한국 사주 — 인생스포',
        shareText: '한자 없이 읽는 내 사주 이야기. 내 일간 무료로 찾아보기:'
      }
    },

    // ─────────────────────────────────────────────────────────────
    //  Five elements
    // ─────────────────────────────────────────────────────────────
    elements: {
      wood: { en: 'Wood', ko: '목', hanja: '木', keyword: { en: 'Growth', ko: '성장' }, color: '#8DC6A0' },
      fire: { en: 'Fire', ko: '화', hanja: '火', keyword: { en: 'Spark', ko: '열정' }, color: '#F08A6A' },
      earth: { en: 'Earth', ko: '토', hanja: '土', keyword: { en: 'Ground', ko: '중심' }, color: '#D8B46A' },
      metal: { en: 'Metal', ko: '금', hanja: '金', keyword: { en: 'Edge', ko: '결단' }, color: '#CBD3DE' },
      water: { en: 'Water', ko: '수', hanja: '水', keyword: { en: 'Flow', ko: '흐름' }, color: '#7FB3E8' }
    },

    // ─────────────────────────────────────────────────────────────
    //  Ten gods (십신)
    // ─────────────────────────────────────────────────────────────
    tenGods: {
      bijian: { hanja: '比肩', en: 'Peer', ko: '비견' },
      jiecai: { hanja: '劫財', en: 'Rival', ko: '겁재' },
      shishen: { hanja: '食神', en: 'Creator', ko: '식신' },
      shangguan: { hanja: '傷官', en: 'Maverick', ko: '상관' },
      piancai: { hanja: '偏財', en: 'Opportunity', ko: '편재' },
      zhengcai: { hanja: '正財', en: 'Steady Wealth', ko: '정재' },
      qisha: { hanja: '七殺', en: 'Pressure', ko: '칠살' },
      zhengguan: { hanja: '正官', en: 'Structure', ko: '정관' },
      pianyin: { hanja: '偏印', en: 'Intuition', ko: '편인' },
      zhengyin: { hanja: '正印', en: 'Mentor', ko: '정인' }
    },

    // Today's one-line energy by ten god (today's stem relative to your Day Master)
    todayLines: {
      bijian: { en: 'Peer day — do your own thing and skip the comparison game.', ko: '비견의 날 — 남과 비교 말고 내 일에 집중하기 좋아요.' },
      jiecai: { en: 'Shared-spark day — collaborate, but keep money plans to yourself.', ko: '겁재의 날 — 함께 즐기되 돈 이야기는 아껴 두세요.' },
      shishen: { en: 'Easy-flow day — create, eat something good, and let it be fun.', ko: '식신의 날 — 만들고, 맛있는 걸 먹고, 즐겁게 흘려보내요.' },
      shangguan: { en: 'Sharp-mind day — say it beautifully, or save it for tomorrow.', ko: '상관의 날 — 말은 고르거나, 내일의 나에게 맡겨요.' },
      piancai: { en: 'Opportunity day — reach out, spot the opening, spend lightly.', ko: '편재의 날 — 연락하고 기회를 엿보되 지갑은 가볍게.' },
      zhengcai: { en: 'Steady-earning day — practical tasks and small wins pay off.', ko: '정재의 날 — 현실적인 일을 하나씩 해치우면 성과가 남아요.' },
      qisha: { en: 'Pressure day — one focused push beats ten worries.', ko: '칠살의 날 — 걱정 열 가지보다 한 가지 집중이 이겨요.' },
      zhengguan: { en: 'Order day — routines, manners and a tidy desk win.', ko: '정관의 날 — 루틴, 예의, 정돈된 책상이 이기는 날이에요.' },
      pianyin: { en: 'Introvert day — study, walk alone, trust your hunch.', ko: '편인의 날 — 혼자 걷고 공부하고, 직감을 믿어 보세요.' },
      zhengyin: { en: 'Comfort day — ask for help, learn something, rest well.', ko: '정인의 날 — 도움을 청하고 배우고 푹 쉬기 좋아요.' }
    },

    // Monthly action per ten god (2027 month map)
    monthLines: {
      bijian: { mode: 'act', en: 'Own it — launch your own thing, team up with equals.', ko: '내 것에 집중 — 자기 주도 프로젝트와 동지 협업.' },
      jiecai: { mode: 'act', en: 'Allies and rivalry — share the spotlight, keep the budget clear.', ko: '동료와 경쟁 — 무대는 나누되 예산은 분명히.' },
      shishen: { mode: 'act', en: 'Craft and enjoyment — make something and let people see it.', ko: '창작과 여유 — 만들고 사람들에게 보여 주세요.' },
      shangguan: { mode: 'push', en: 'Voice and visibility — negotiate, present, speak up.', ko: '표현과 협상 — 협의하고 발표하고 말해 보세요.' },
      piancai: { mode: 'act', en: 'Opportunity and network — ask, pitch, explore.', ko: '기회와 인맥 — 제안하고 탐색해 보세요.' },
      zhengcai: { mode: 'push', en: 'Steady work and money — deliver, collect, budget.', ko: '꾸준한 실적과 수입 — 마감하고 정산하고 아껴요.' },
      qisha: { mode: 'push', en: 'Pressure and challenge — one bold push, guard your energy.', ko: '압박과 도전 — 한 번 과감하게, 체력은 챙기기.' },
      zhengguan: { mode: 'push', en: 'Role and rules — apply, organise, take the title.', ko: '역할과 규칙 — 지원하고 정리하고 책임을 맡아요.' },
      pianyin: { mode: 'hold', en: 'Study and intuition — deep work, solo time, sharp skills.', ko: '공부와 직관 — 몰입, 혼자만의 시간, 기술 갈고닦기.' },
      zhengyin: { mode: 'hold', en: 'Mentors and rest — learn, ask for help, heal.', ko: '배움과 휴식 — 배우고 도움을 청하고 회복하기.' }
    },

    modes2027: {
      push: { en: 'PUSH', ko: '밀어붙이기', desc: { en: 'Move forward, ask, deliver', ko: '앞으로 밀고 나가기' }, color: '#F08A6A' },
      act: { en: 'ACT', ko: '행동', desc: { en: 'Build, share, reach out', ko: '만들고 나누고 손 내밀기' }, color: '#D8B46A' },
      hold: { en: 'HOLD', ko: '충전', desc: { en: 'Learn, rest, repair', ko: '배우고 쉬고 정비하기' }, color: '#7FB3E8' }
    },

    // ─────────────────────────────────────────────────────────────
    //  Ten Day Masters (천간) — keyed by stem index 0..9
    // ─────────────────────────────────────────────────────────────
    stems: [
      { // 0 甲
        element: 'wood', yinYang: { en: 'Yang Wood', ko: '양목' },
        title: { en: 'Jia Wood', ko: '갑목' }, name: { en: 'The Tall Tree', ko: '큰 나무' },
        story: {
          en: 'You are the tall tree. You grow in a straight line toward the light, and people rest in your shade without being asked. Born with a sense of direction, you would rather stand for something than drift with the crowd. Your strength is steady growth — the kind that takes years and then surprises everyone. Even the tallest tree bends in a storm; flexibility isn’t surrender, it’s how you keep standing.',
          ko: '당신은 큰 나무입니다. 빛을 향해 곧게 자라고, 말하지 않아도 사람들이 그늘 아래 쉬어 갑니다. 방향을 아는 사람이라 무리에 휩쓸리기보다 무언가를 지켜내는 쪽을 택하죠. 강점은 꾸준한 성장이에요. 오래 걸리는 대신, 어느 순간 모두를 놀라게 만드는 성장이죠. 가장 큰 나무도 폭풍 앞에서는 몸을 굽힙니다. 유연함은 항복이 아니라, 계속 서 있기 위한 방법이에요.'
        },
        strengths: { en: ['Natural direction and quiet leadership', 'Generous — gives shade without keeping score', 'Patient, long-game builder'], ko: ['타고난 방향 감각과 조용한 리더십', '베풀 줄 아는 넉넉함 — 대가를 따지지 않아요', '길게 보고 꾸준히 쌓는 힘'] },
        love: { en: 'You show love by protecting and providing. Say it in words too — the people close to you need to hear that the shelter is theirs.', ko: '사랑은 지켜 주고 책임지는 방식으로 표현해요. 말로도 꼭 해 주세요. 곁에 있는 사람은 그 그늘이 자기 것이라는 말을 들어야 하니까요.' },
        work: { en: 'You thrive when you can build something lasting — leading a team, growing a venture, or being the one everyone trusts to hold the line.', ko: '오래 남는 무언가를 만들 때 힘을 내요. 팀을 이끌거나, 사업을 키우거나, 모두가 믿고 기대는 자리에 있을 때죠.' },
        shadow: { en: 'Pride that refuses to bend; saying “I’m fine” when the branches are heavy.', ko: '굽히지 않으려는 자존심, 가지가 무거운데도 “난 괜찮아”라고 말하는 습관.' },
        balance: { en: 'Spend ten minutes near real water — a shower, a walk by a river. In your chart, water feeds wood. Rest isn’t a detour; it’s your root system.', ko: '물 가까이에서 10분만 보내 보세요. 샤워도, 강변 산책도 좋아요. 나무에게 물이 기운을 주듯, 휴식은 곁길이 아니라 당신의 뿌리입니다.' }
      },
      { // 1 乙
        element: 'wood', yinYang: { en: 'Yin Wood', ko: '음목' },
        title: { en: 'Yi Wood', ko: '을목' }, name: { en: 'The Ivy & Wildflower', ko: '덩굴과 들꽃' },
        story: {
          en: 'You are the vine and the wildflower — soft on the outside, impossible to keep down. You grow around obstacles instead of pushing through them, and you bloom in the cracks everyone else walked past. Your gift is grace under pressure: you read a room in a second and make people feel seen. When you trust your own taste, you turn everyday things into something worth remembering.',
          ko: '당신은 덩굴과 들꽃입니다. 겉은 부드럽지만, 누구도 짓밟을 수 없는 생명력이 있어요. 장애물을 밀어붙이기보다 휘감아 올라가고, 다른 사람들이 지나친 틈에서 꽃을 피웁니다. 강점은 압박 속의 우아함이에요. 방 안의 공기를 한순간에 읽고, 사람들 각자가 보인다고 느끼게 해 주죠. 자기 취향을 믿기 시작하면, 평범한 것들을 기억에 남는 무언가로 바꿔 놓습니다.'
        },
        strengths: { en: ['Adaptable and quietly persistent', 'Sensitive to people and mood', 'Refined taste in style and words'], ko: ['유연하지만 끈질긴 적응력', '사람과 분위기를 읽는 섬세함', '스타일과 문장을 가다듬는 감각'] },
        love: { en: 'You love with small, attentive gestures. Choose people who water you back instead of only admiring the flowers.', ko: '작고 세심한 몸짓으로 사랑을 표현해요. 꽃만 바라봐 주는 사람보다, 물을 직접 주는 사람 곁에 있으세요.' },
        work: { en: 'You shine in design, writing, beauty, care, or any role that needs imagination and people sense — the connector who makes a team feel warm.', ko: '디자인, 글쓰기, 뷰티, 돌봄처럼 상상력과 사람을 읽는 힘이 필요한 일에서 빛나요. 팀의 온도를 올려 주는 연결자 역할이 특히 잘 맞아요.' },
        shadow: { en: 'Overthinking what others think; clinging to a vine that no longer supports you.', ko: '남의 시선을 오래 곱씹는 습관, 더 이상 기댈 수 없는 덩굴에 매달리는 마음.' },
        balance: { en: 'Ask for one clear “yes” today instead of hinting. A little sunlight beats a hundred days of guessing — for you and the people around you.', ko: '오늘은 눈치를 주기보다 한 번 분명하게 물어보세요. 햇빛 한 줄기가, 백 일 동안의 추측보다 낫습니다. 나에게도, 주변 사람에게도요.' }
      },
      { // 2 丙
        element: 'fire', yinYang: { en: 'Yang Fire', ko: '양화' },
        title: { en: 'Bing Fire', ko: '병화' }, name: { en: 'The Sun', ko: '태양' },
        story: {
          en: 'You are the sun. Warm, direct, impossible to ignore. You light up a room the moment you walk in, and you find lies more exhausting than truth. Your energy is a gift: people come to you when they need courage. Remember that the sun has to set too — your warmth lasts longer when you give it a rhythm instead of burning through it.',
          ko: '당신은 태양입니다. 따뜻하고 직설적이며, 존재만으로도 시선을 끕니다. 방에 들어서는 순간 공기가 밝아지고, 거짓말은 진실보다 더 지치게 느껴지죠. 그 에너지는 선물이에요. 사람들은 용기가 필요할 때 당신을 찾습니다. 다만 태양도 져야 한다는 걸 기억하세요. 타 버리기보다 리듬을 주면, 그 온기가 더 오래갑니다.'
        },
        strengths: { en: ['Radiant confidence and honesty', 'Generous with energy and encouragement', 'Quick to act, quick to forgive'], ko: ['환하게 빛나는 자신감과 솔직함', '아낌없이 기운을 나눠 주는 너그러움', '빠른 실행력과 빠른 용서'] },
        love: { en: 'You love loudly and openly. Someone who appreciates your warmth — and lets you have quiet evenings — is your match.', ko: '사랑을 크고 솔직하게 표현해요. 당신의 따뜻함을 알아주면서, 조용한 저녁도 함께 즐겨 줄 사람이 잘 맞아요.' },
        work: { en: 'You excel where you are seen: presenting, leading, selling, performing, or energising a team through a hard push.', ko: '사람들 앞에 서는 자리에서 빛나요. 발표, 리더십, 영업, 공연처럼 무대가 있고, 힘든 고비에서 팀에 불을 붙이는 역할이 잘 맞습니다.' },
        shadow: { en: 'A short fuse and impatience; giving everything at noon and having nothing left by midnight.', ko: '짧은 인내심, 조급함. 정오에 모든 걸 쏟아 붓고 자정에는 아무것도 남지 않는 패턴.' },
        balance: { en: 'Schedule your sunset. One technology-free evening a week recharges you faster than any ambition.', ko: '일몰 시간을 정해 보세요. 일주일에 한 번, 화면 없는 저녁이 어떤 야망보다 빠르게 기운을 채워 줍니다.' }
      },
      { // 3 丁
        element: 'fire', yinYang: { en: 'Yin Fire', ko: '음화' },
        title: { en: 'Ding Fire', ko: '정화' }, name: { en: 'The Lantern', ko: '등불' },
        story: {
          en: 'You are the lantern — a small, steady light that makes a room feel like home. You notice what others miss: the pause in a voice, the feeling behind the words. Your warmth is intimate rather than loud, and you would choose one deep conversation over a hundred introductions. When you trust your intuition, you guide people more surely than any spotlight could.',
          ko: '당신은 등불입니다. 크지 않지만 꺼지지 않는 빛으로, 방 안을 집처럼 만들어 줍니다. 남들이 지나치는 것을 봅니다. 목소리의 멈춤, 말 뒤에 숨은 마음까지요. 당신의 온기는 화려하기보다 다정하고, 백 번의 인사보다 한 번의 깊은 대화를 택하죠. 직감을 믿기 시작하면, 어떤 스포트라이트보다 사람을 잘 이끕니다.'
        },
        strengths: { en: ['Deep intuition and attention to detail', 'Warm, loyal, quietly magnetic', 'Can make the ordinary feel sacred'], ko: ['깊은 직관과 디테일을 보는 눈', '따뜻하고 의리 있으며 조용히 사람을 끄는 힘', '평범한 순간을 특별하게 만드는 감각'] },
        love: { en: 'You remember the tiny things — their coffee order, the song from that night. Let yourself be cared for just as carefully.', ko: '작은 것들을 기억해요. 그 사람의 커피 취향, 그날 밤의 노래까지. 당신도 그만큼 세심하게 사랑받아도 괜찮아요.' },
        work: { en: 'You are a natural at storytelling, teaching, design or healing work — any role where a personal touch turns good into unforgettable.', ko: '스토리텔링, 가르침, 디자인, 치유처럼 개인적인 손길이 좋은 것을 잊지 못할 것으로 바꾸는 일이 천직이에요.' },
        shadow: { en: 'Flickering with moods: self-doubt at midnight, over-giving to the point of burnout.', ko: '기분 따라 흔들리는 불빛. 자정의 자책, 베풀다 지쳐 버리는 습관.' },
        balance: { en: 'Keep the lantern company: write three lines before bed, or light a real candle and breathe. Small rituals keep small flames steady.', ko: '등불 곁을 지켜 주세요. 자기 전 세 줄 일기, 진짜 촛불 하나 켜고 숨 고르기. 작은 의식이 작은 불꽃을 오래 지켜 줍니다.' }
      },
      { // 4 戊
        element: 'earth', yinYang: { en: 'Yang Earth', ko: '양토' },
        title: { en: 'Wu Earth', ko: '무토' }, name: { en: 'The Mountain', ko: '큰 산' },
        story: {
          en: 'You are the mountain — solid, patient, and the one people build their lives around. You don’t chase attention; you just keep standing, through seasons and storms. Your reliability is a rare kind of charisma. The mountain’s lesson is to let things change shape on its slopes: a new path here, a landslide there. Move with life, not only against it.',
          ko: '당신은 큰 산입니다. 단단하고 묵묵하며, 사람들이 삶을 기대어 사는 존재죠. 관심을 쫓기보다 계절과 폭풍을 지나며 그 자리를 지킵니다. 그 신뢰감은 흔치 않은 매력이에요. 산의 숙제는 변화를 허락하는 일입니다. 비탈에 새 길이 나고, 가끔은 무너져 내리기도 하죠. 삶을 거스르기만 하지 말고, 함께 움직여 보세요.'
        },
        strengths: { en: ['Steadfast, dependable presence', 'Big-picture patience and grit', 'Naturally protects and provides'], ko: ['흔들리지 않는 든든한 존재감', '큰 그림을 보는 인내와 끈기', '타고난 보호자이자 기댈 곳'] },
        love: { en: 'You show love by being there, always. Add a little surprise now and then — the mountain can be romantic too.', ko: '사랑은 늘 곁에 있어 주는 방식으로 표현해요. 가끔은 작은 깜짝 선물도 괜찮아요. 산도 로맨틱할 수 있으니까요.' },
        work: { en: 'You do well in long-haul roles — management, real estate, engineering, operations, anything that rewards trust and stamina.', ko: '관리, 부동산, 엔지니어링, 운영처럼 신뢰와 지구력이 빛을 발하는 긴 호흡의 일이 잘 맞아요.' },
        shadow: { en: 'Stubbornness — holding the same stance long after the weather changed.', ko: '고집 — 날씨가 바뀐 뒤에도 같은 자세를 지키는 것.' },
        balance: { en: 'Let one small plan change today without explaining why. Flexibility keeps the mountain from becoming a wall.', ko: '오늘 작은 계획 하나쯤은 이유를 설명하지 않고 바꿔 보세요. 유연함이 산을 벽으로 변하지 않게 해 줍니다.' }
      },
      { // 5 己
        element: 'earth', yinYang: { en: 'Yin Earth', ko: '음토' },
        title: { en: 'Ji Earth', ko: '기토' }, name: { en: 'The Garden Soil', ko: '기름진 밭' },
        story: {
          en: 'You are the garden soil — quiet, fertile, and the reason things actually grow. You notice the needs of everyone around you and tend to them without being asked. Your calm is a superpower in noisy rooms. Remember that soil needs its own rest and nourishment too: a field that grows everyone else’s harvest has to lie fallow sometimes.',
          ko: '당신은 기름진 밭입니다. 조용하지만, 무언가가 실제로 자라게 하는 이유예요. 주변 사람들의 필요를 먼저 알아채고, 말하기 전에 돌보기 시작하죠. 시끄러운 방 안에서 그 차분함은 초능력입니다. 다만 흙도 쉬고 양분을 채워야 해요. 모두의 수확을 키워 온 밭은 가끔은 비워 두어야 합니다.'
        },
        strengths: { en: ['Nurturing, attentive to everyone’s needs', 'Practical wisdom and patience', 'Makes people feel safe and understood'], ko: ['주변의 필요를 알아채는 돌봄의 힘', '현실적인 지혜와 인내심', '사람을 안심시키고 이해받는 느낌을 주는 능력'] },
        love: { en: 'You love by taking care of details. Let your partner tend to you too — you deserve to be the seed sometimes, not only the soil.', ko: '세세한 것을 챙기는 것으로 사랑해요. 이제는 누군가가 당신을 돌봐도 좋습니다. 늘 흙이 아니라, 가끔은 씨앗이어도 괜찮아요.' },
        work: { en: 'You are the quiet backbone of teams: education, HR, care, hospitality, planning — roles where patience and care create results.', ko: '교육, 인사, 돌봄, 환대, 기획처럼 인내와 배려가 결과를 만드는 분야에서 팀의 조용한 척추가 됩니다.' },
        shadow: { en: 'Swallowing your needs until resentment grows in the dark.', ko: '자기 필요를 삼키다가, 어느 날 그 서운함이 어둠 속에서 자라나게 두는 것.' },
        balance: { en: 'Say “what about me?” once today, gently. A garden that is watered by its owner grows for decades.', ko: '오늘 한 번은 부드럽게 “나는요?”라고 물어보세요. 주인이 직접 물을 주는 밭은 수십 년을 갑니다.' }
      },
      { // 6 庚
        element: 'metal', yinYang: { en: 'Yang Metal', ko: '양금' },
        title: { en: 'Geng Metal', ko: '경금' }, name: { en: 'The Sword', ko: '강철 칼' },
        story: {
          en: 'You are the sword — forged, clear-cut, and honest to the point of being startling. You cut through nonsense fast and hate wasted motion. People trust you with the hard decisions because you don’t flinch. A sword is judged by what it protects, not just how it shines: the moment you aim your bluntness at a problem instead of a person, you are unstoppable.',
          ko: '당신은 강철 칼입니다. 단단하고 명확하며, 놀랄 만큼 솔직합니다. 군더더기를 빠르게 잘라 내고, 헛된 움직임을 싫어하죠. 사람들이 어려운 결정을 당신에게 맡기는 이유는, 당신이 흔들리지 않기 때문입니다. 칼이 아름다운 이유는 빛나는 것만이 아니라 무엇을 지키는지에 있습니다. 직설을 사람이 아니라 문제에 겨누는 순간, 누구도 당신을 막을 수 없어요.'
        },
        strengths: { en: ['Decisive, clear and direct', 'Loyal to principles and to the team', 'Brave under pressure'], ko: ['결단력 있고 명확한 표현', '원칙과 팀에 대한 의리', '압박 앞에서 흔들리지 않는 용기'] },
        love: { en: 'You are fiercely protective and refreshingly honest. Soften the blade with tone — what you mean as truth can land as a cut.', ko: '지키는 마음이 강하고 솔직함이 시원해요. 다만 말투의 칼끝을 살짝 무디게 해 주세요. 진심이 상처로 닿는 순간이 있으니까요.' },
        work: { en: 'You are built for high-stakes roles: law, engineering, surgery, finance, operations — anywhere ambiguity is expensive.', ko: '법, 엔지니어링, 의료, 금융, 운영처럼 모호함이 비싼 자리가 당신의 무대예요.' },
        shadow: { en: 'Bluntness that wounds; pushing forward with steel when a softer touch was needed.', ko: '상처가 되는 직설, 부드러움이 필요할 때 강철로 밀어붙이는 것.' },
        balance: { en: 'Before you decide, ask one question. Three extra seconds of listening turn a blunt sword into a master’s blade.', ko: '결정하기 전에 질문 하나만 해 보세요. 3초 더 듣는 것이 거친 칼을 명장의 검으로 다듬습니다.' }
      },
      { // 7 辛
        element: 'metal', yinYang: { en: 'Yin Metal', ko: '음금' },
        title: { en: 'Xin Metal', ko: '신금' }, name: { en: 'The Jewel', ko: '보석' },
        story: {
          en: 'You are the jewel — refined, precise, and easy to underestimate until someone sees you up close. You care about quality in a way that feels like a moral code: how a thing is made matters to you. Your sensitivity is your sparkle, not a weakness. Polish it with a little confidence and people will cross the room just to see what you have made.',
          ko: '당신은 보석입니다. 정교하고 섬세하며, 가까이서 볼수록 빛나는 사람이죠. 품질에 대한 당신의 기준은 거의 신념에 가깝습니다. 어떻게 만들어졌는지가 중요하니까요. 그 예민함은 약점이 아니라 반짝임이에요. 자신감을 한 겹 입히면, 사람들이 당신이 만든 것을 보러 방을 가로질러 옵니다.'
        },
        strengths: { en: ['Exquisite taste and attention to detail', 'Tough elegance under softness', 'Loyal and discerning with your circle'], ko: ['섬세한 취향과 디테일을 보는 눈', '부드러움 아래의 단단한 우아함', '좁고 깊게 챙기는 의리'] },
        love: { en: 'You love with high standards because you want real. Choose someone who shows affection in details as small as yours.', ko: '기준이 높은 건 진심을 원하기 때문이에요. 당신만큼 작은 것까지 챙겨 주는 사람을 골라 보세요.' },
        work: { en: 'You flourish in craft and expertise: design, beauty, finance, editing, medicine — any field where finesse beats force.', ko: '디자인, 뷰티, 금융, 편집, 의료처럼 완벽한 손끝이 힘을 이기는 분야에서 재능을 피웁니다.' },
        shadow: { en: 'Perfectionism that picks at the flaws; holding yourself to a standard nobody could meet.', ko: '흠만 파고드는 완벽주의, 누구도 맞출 수 없는 기준을 스스로에게 들이대는 것.' },
        balance: { en: 'Pick one thing today and say “good enough”. A real jewel is loved for its whole, not its facets.', ko: '오늘 딱 하나만 골라 “이 정도면 충분해”라고 말해 보세요. 진짜 보석은 면 하나가 아니라 전체로 사랑받습니다.' }
      },
      { // 8 壬
        element: 'water', yinYang: { en: 'Yang Water', ko: '양수' },
        title: { en: 'Ren Water', ko: '임수' }, name: { en: 'The Ocean', ko: '큰 바다' },
        story: {
          en: 'You are the ocean — wide, deep, and impossible to fence in. Ideas flow through you faster than you can share them, and you are at your best when the horizon is open. Your calm surface hides a powerful current of feeling. Like the sea, you can move anything if you keep moving: go around the rock instead of throwing yourself against it.',
          ko: '당신은 큰 바다입니다. 넓고 깊으며, 누구도 울타리 안에 가둘 수 없죠. 아이디어가 나눌 속도보다 빠르게 흘러가고, 지평선이 열려 있을 때 가장 빛납니다. 고요한 수면 아래에는 강한 감정의 물살이 숨어 있어요. 바다처럼 계속 움직이면 무엇이든 옮길 수 있습니다. 바위에 몸을 부딪치기보다, 돌아서 흐르세요.'
        },
        strengths: { en: ['Big vision and natural adaptability', 'Generous, social, wise beyond your years', 'Thrives in change and new spaces'], ko: ['큰 비전과 타고난 적응력', '넉넉하고 사교적이며 나이답지 않은 지혜', '변화와 새로운 공간에서 힘을 내는 사람'] },
        love: { en: 'You love with freedom and loyalty at once. A partner who can swim beside you — not hold you in a cup — will see your depths.', ko: '자유와 의리를 동시에 주는 게 당신의 사랑이에요. 컵에 담으려 하기보다 곁에서 함께 헤엄쳐 줄 사람이 당신의 깊이를 봅니다.' },
        work: { en: 'You are born for movement: trade, travel, media, tech, entrepreneurship — anywhere the map is still being drawn.', ko: '무역, 여행, 미디어, 테크, 창업처럼 지도가 아직 그려지고 있는 곳이 당신의 무대입니다.' },
        shadow: { en: 'Scattering your energy across too many currents; disappearing into the next big wave.', ko: '너무 많은 물길에 기운을 흩뿌리기, 다음 큰 파도에 휩쓸려 사라지기.' },
        balance: { en: 'Give one idea a fixed channel — a daily hour, a single note file. An ocean with a river reaches further than a flood.', ko: '아이디어 하나에 고정된 물길을 내어 주세요. 매일 한 시간, 노트 한 개면 충분해요. 강을 품은 바다가 넘쳐흐르는 물보다 멀리 갑니다.' }
      },
      { // 9 癸
        element: 'water', yinYang: { en: 'Yin Water', ko: '음수' },
        title: { en: 'Gui Water', ko: '계수' }, name: { en: 'The Rain & Mist', ko: '이슬비' },
        story: {
          en: 'You are the rain — soft, quiet, and the reason everything else gets to bloom. You read people the way clouds read the sky, and your imagination wanders into places others never visit. Your quiet presence is deeply comforting, even when you feel like you are not doing enough. Trust your sensitivity: rain doesn’t shout, yet it makes the whole forest grow.',
          ko: '당신은 이슬비입니다. 조용히 내려, 모든 것이 꽃 피게 하는 사람이죠. 구름이 하늘을 읽듯 사람을 읽고, 상상력은 누구도 가 보지 않은 곳까지 흘러갑니다. 조용한 존재감은 깊은 위로가 됩니다. 스스로 부족하다고 느낄 때도요. 그 섬세함을 믿으세요. 비는 소리치지 않지만, 숲 전체를 자라게 하니까요.'
        },
        strengths: { en: ['Imaginative, intuitive, quietly perceptive', 'Gentle resilience that outlasts stronger types', 'Creative and deeply empathetic'], ko: ['상상력과 직관, 조용한 관찰력', '강한 사람들보다 오래 버티는 부드러운 회복력', '창의적이고 깊이 공감하는 마음'] },
        love: { en: 'You love deeply and quietly, noticing everything. Say what you feel out loud — rain is lovely, but people need to hear that it is welcome.', ko: '깊고 조용하게 사랑하며 모든 걸 알아채요. 느끼는 마음은 소리 내어 말해 주세요. 비는 고맙지만, 반갑다는 말을 들어야 할 때가 있으니까요.' },
        work: { en: 'You shine in creative, caring or research work: writing, psychology, education, art, healing — places where sensitivity becomes insight.', ko: '글쓰기, 심리, 교육, 예술, 치유처럼 섬세함이 통찰이 되는 곳에서 빛납니다.' },
        shadow: { en: 'Getting lost in daydreams or moods; doubting a voice that is usually right.', ko: '공상과 기분에 잠겨 버리기, 대개 맞는 자기 목소리를 의심하기.' },
        balance: { en: 'Write down one dream and give it a small practical step. Mist that gathers becomes a spring.', ko: '꿈 하나를 적고 작은 실행 한 걸음을 붙여 보세요. 모인 안개는 언젠가 샘이 됩니다.' }
      }
    ],

    // ─────────────────────────────────────────────────────────────
    //  12 Earthly Branches (지지) — keyed by branch index 0..11
    // ─────────────────────────────────────────────────────────────
    branches: [
      { pinyin: 'Zi', ko: '자수', animal: { en: 'Rat', ko: '쥐' } },
      { pinyin: 'Chou', ko: '축토', animal: { en: 'Ox', ko: '소' } },
      { pinyin: 'Yin', ko: '인목', animal: { en: 'Tiger', ko: '호랑이' } },
      { pinyin: 'Mao', ko: '묘목', animal: { en: 'Rabbit', ko: '토끼' } },
      { pinyin: 'Chen', ko: '진토', animal: { en: 'Dragon', ko: '용' } },
      { pinyin: 'Si', ko: '사화', animal: { en: 'Snake', ko: '뱀' } },
      { pinyin: 'Wu', ko: '오화', animal: { en: 'Horse', ko: '말' } },
      { pinyin: 'Wei', ko: '미토', animal: { en: 'Goat', ko: '양' } },
      { pinyin: 'Shen', ko: '신금', animal: { en: 'Monkey', ko: '원숭이' } },
      { pinyin: 'You', ko: '유금', animal: { en: 'Rooster', ko: '닭' } },
      { pinyin: 'Xu', ko: '술토', animal: { en: 'Dog', ko: '개' } },
      { pinyin: 'Hai', ko: '해수', animal: { en: 'Pig', ko: '돼지' } }
    ],

    // ─────────────────────────────────────────────────────────────
    //  2027 Jeongmi (丁未) preview — keyed by Day Master stem index
    // ─────────────────────────────────────────────────────────────
    year2027: [
      { // 甲 — 丁 傷官 / 未 正財
        kw: { en: 'Voice into income', ko: '재능이 돈이 되는 해' },
        line: {
          en: '2027 turns your self-expression into something tangible — the year to put your name on your work, negotiate your worth, and stop calling it “just a hobby.” The Fire Goat is also Wood’s storehouse, so what you plant now keeps growing long after.',
          ko: '2027년은 자기표현이 눈에 보이는 결과로 바뀌는 해예요. 내 이름을 걸고 일을 내놓고, 그 값어치를 당당히 협의하기 좋은 시기죠. 더는 “그냥 취미”라고 부르지 않아도 됩니다. 정미년의 양(未)은 나무의 창고이기도 해서, 지금 심은 것은 오래 자랍니다.'
        },
        tip: { en: 'Publish one thing every month. Visibility is this year’s currency.', ko: '한 달에 하나씩 발표해 보세요. 올해의 화폐는 노출입니다.' }
      },
      { // 乙 — 丁 食神 / 未 偏財
        kw: { en: 'Soft power, sweet harvest', ko: '부드러운 재능, 뜻밖의 수확' },
        line: {
          en: 'Your gentle craft finally gets noticed. 2027 favours creators who enjoy what they make, and unexpected income or opportunities arrive through people who love your work. Keep it playful — the Goat rewards the relaxed creator more than the desperate one.',
          ko: '부드러운 재능이 드디어 눈에 띄는 해예요. 2027년은 즐기면서 만드는 사람에게 유리하고, 내 작업을 좋아하는 사람을 통해 뜻밖의 수입이나 기회가 들어옵니다. 마음을 편하게 먹어 보세요. 절박한 사람보다 여유로운 창작자에게 양(未)이 더 너그럽답니다.'
        },
        tip: { en: 'Share the process, not only the finished piece. People buy the story behind it.', ko: '완성품만이 아니라 과정도 나눠 보세요. 사람들은 그 뒤의 이야기를 좋아합니다.' }
      },
      { // 丙 — 丁 劫財 / 未 傷官
        kw: { en: 'Shared fire, clear ledger', ko: '함께 타오르되 셈은 정확히' },
        line: {
          en: 'Friends, collaborators and rivals show up in force. 2027 is thrilling and a little spendy — great for launching with a partner, risky for lending money. Use the Goat’s grounding earth to finish what the crowd starts.',
          ko: '친구, 협업자, 라이벌이 힘껏 등장합니다. 2027년은 신나고 지갑도 조금 가벼워지는 해예요. 동업으로 시작하기엔 좋지만, 돈을 빌려주기엔 위험이 있어요. 여럿이 시작한 일을 끝내는 건 양(未)의 흙 기운에게 맡기세요.'
        },
        tip: { en: 'Put splits and roles in writing before the excitement starts.', ko: '설레기 전에 몫과 역할을 글로 남겨 두세요.' }
      },
      { // 丁 — 丁 比肩 / 未 食神
        kw: { en: 'Your own year', ko: '내 목소리가 커지는 해' },
        line: {
          en: 'A rare “same-energy” year: you feel more like yourself than you have in a decade. Peers appear — allies and mirror images. The Goat adds a creative, nourishing earthness: feed your body, feed your art, and let people see the real you.',
          ko: '십 년에 한 번쯤 오는 같은 기운의 해예요. 그동안보다 훨씬 “나다운” 기분이 들 겁니다. 동료와 동지, 그리고 거울 같은 사람들이 나타나고, 양(未)의 흙은 창작과 먹거리로 당신을 채워 줍니다. 몸과 예술을 먹이고, 진짜 모습을 보여 주세요.'
        },
        tip: { en: 'Say yes to the room that feels like you — and protect your bedtime.', ko: '나다운 기분이 드는 자리에 응하고, 잠자리만은 꼭 지키세요.' }
      },
      { // 戊 — 丁 正印 / 未 劫財
        kw: { en: 'Mentors & learning', ko: '스승과 배움이 오는 해' },
        line: {
          en: 'A supportive year for study, certification, teachers and anything that makes you feel held. 2027 rewards the student in you. Because the Goat also brings peers who lean on your mountain, share what you learn — it comes back doubled.',
          ko: '공부, 자격증, 스승처럼 나를 받쳐 주는 것들이 힘이 되는 해예요. 2027년은 당신 안의 학생을 응원합니다. 양(未)이 당신의 산에 기대려는 동료들을 데려오니, 배운 것을 나눠 주세요. 두 배로 돌아옵니다.'
        },
        tip: { en: 'Sign up for one structured course. Structure beats willpower.', ko: '체계 있는 강의 하나에 등록해 보세요. 의지보다 구조가 이깁니다.' }
      },
      { // 己 — 丁 偏印 / 未 比肩
        kw: { en: 'Quiet mastery', ko: '조용히 깊어지는 해' },
        line: {
          en: 'An inward year: niche skills, intuition, writing, a solo project. You will feel more yourself and less inclined to explain. The Goat brings peers and earth to earth — choose your few people carefully and let your garden go deep instead of wide.',
          ko: '안쪽으로 깊어지는 해예요. 전문 기술, 직관, 글쓰기, 혼자 하는 프로젝트가 잘 맞습니다. 설명을 줄이고 더 나다워집니다. 양(未)은 흙과 흙을 만나 동료를 데려오니, 사람은 몇 명만 골라 깊게, 밭은 넓히기보다 깊게 가꾸세요.'
        },
        tip: { en: 'Pick one skill and give it six months. Depth is your advantage.', ko: '기술 하나를 골라 6개월을 주세요. 깊이가 당신의 무기입니다.' }
      },
      { // 庚 — 丁 正官 / 未 正印
        kw: { en: 'Recognition & role', ko: '자리와 인정이 잡히는 해' },
        line: {
          en: '2027 puts you on the official path — titles, responsibility and the respect you have earned. It is a great year to apply, negotiate, lead and sign. The Goat’s earth supports your metal: structure feels like possibility, not a cage.',
          ko: '2027년은 공식적인 길로 들어서는 해예요. 직책, 책임, 그리고 그동안 쌓아 온 존중이 자리를 잡습니다. 지원하고, 협상하고, 이끌고, 서명하기 좋은 시기죠. 양(未)의 흙이 금을 받쳐 주니, 구조가 우리가 아니라 가능성으로 느껴집니다.'
        },
        tip: { en: 'Update your CV and ask for the meeting you have been avoiding.', ko: '이력서를 다듬고, 미뤄 둔 요청을 꺼내 보세요.' }
      },
      { // 辛 — 丁 七殺 / 未 偏印
        kw: { en: 'Pressure into diamond', ko: '압박이 다이아몬드가 되는 해' },
        line: {
          en: 'A demanding, exciting year: high standards, big challenges and a spotlight that tests your polish. The Goat gives you a study-room refuge — leaning on your own expertise turns the pressure into a gem. Don’t polish alone; ask for the help you would offer a friend.',
          ko: '까다롭고 신나는 해예요. 높은 기준, 큰 도전, 그리고 당신의 완성도를 시험하는 스포트라이트가 있습니다. 양(未)은 공부방 같은 피난처가 되어 주니, 쌓아 온 전문성이 압박을 보석으로 바꿔 줍니다. 혼자만 갈고닦지 말고, 친구에게 해 줄 만한 도움을 나에게도 청하세요.'
        },
        tip: { en: 'Block one study or recovery slot each week before the calendar fills.', ko: '일정이 차기 전에 매주 공부·회복 시간을 먼저 막아 두세요.' }
      },
      { // 壬 — 丁 正財 / 未 正官
        kw: { en: 'The magnet year', ko: '관계와 재물이 끌리는 해' },
        line: {
          en: 'Ding Fire meets your Yang Water in a famous pairing (丁壬合) — 2027 is magnetic: relationships, partnerships and steady income are drawn to you. The Goat’s earth gives your ocean a shore — choose what and who deserves your flow.',
          ko: '정화(丁火)가 임수(壬水)와 부딪혀 유명한 합(丁壬合)을 이뤄요. 2027년은 자석 같은 해로, 인연과 동업, 꾸준한 수입이 당신 쪽으로 끌려옵니다. 양(未)의 흙은 바다에 기슭을 만들어 줍니다. 내 물길을 받을 만한 일과 사람을 골라 보세요.'
        },
        tip: { en: 'Have the important conversation — and write down the numbers.', ko: '중요한 대화를 미루지 말고, 숫자는 꼭 적어 두세요.' }
      },
      { // 癸 — 丁 偏財 / 未 七殺
        kw: { en: 'Opportunity with teeth', ko: '기회와 시험이 함께 오는 해' },
        line: {
          en: 'Lucky breaks and side opportunities float in, but the Goat also asks you to stand under pressure. Say yes to the opportunity, not to the overwhelm — the mist gets stronger when it chooses a direction.',
          ko: '뜻밖의 행운과 부업 기회가 떠다니는 해예요. 다만 양(未)은 압박 앞에 서 보라고도 합니다. 과부하가 아니라 기회에 “예”라고 말해 보세요. 안개는 방향을 정할 때 더 힘차집니다.'
        },
        tip: { en: 'Take one opportunity all the way instead of three halfway.', ko: '세 개를 반쯤 하기보다, 하나를 끝까지 해 보세요.' }
      }
    ],

    // Day-branch relationship with 2027’s Goat (未) — keyed by branch index
    branch2027: {
      chou: { tag: { en: 'Clash (衝)', ko: '충(沖)' }, line: { en: 'Ox meets Goat in a clash — open the doors, expect a move, a departure, or a plan that reshuffles. Don’t sign on impulse.', ko: '소(丑)와 양(未)이 충으로 부딪혀요. 이사·이직·관계의 재편처럼 크게 흔들리는 일이 생기기 쉬워요. 즉흥적인 계약은 잠시 미루세요.' } },
      wu: { tag: { en: 'Harmony (合)', ko: '합(合)' }, line: { en: 'Horse and Goat pair in harmony — warmth, friendship and a partner who gets you. Say yes to the invitation.', ko: '말(午)과 양(未)이 합을 이뤄요. 따뜻한 인연과 협력이 들어오는 해예요. 초대에는 흔쾌히 응해 보세요.' } },
      mao: { tag: { en: 'Half-combination (半合)', ko: '반합(半合)' }, line: { en: 'Rabbit joins Goat in a wood half-triangle — growth, learning and creative projects gather momentum.', ko: '토끼(卯)가 양(未)과 목 기운의 반합을 이뤄요. 배움과 창작 프로젝트에 탄력이 붙습니다.' } },
      hai: { tag: { en: 'Half-combination (半合)', ko: '반합(半合)' }, line: { en: 'Pig joins Goat in a wood half-triangle — growth, learning and creative projects gather momentum.', ko: '돼지(亥)가 양(未)과 목 기운의 반합을 이뤄요. 배움과 창작 프로젝트에 탄력이 붙습니다.' } },
      xu: { tag: { en: 'Punishment (刑)', ko: '형(刑)' }, line: { en: 'Dog and Goat rub into a punishment — the friction is about boundaries. Say what you need before you resent it.', ko: '개(戌)와 양(未)이 형으로 닿아요. 경계에 대한 마찰이 올 수 있어요. 서운해지기 전에 먼저 말해 보세요.' } },
      zi: { tag: { en: 'Harm (害)', ko: '해(害)' }, line: { en: 'Rat and Goat meet in a harm — small misunderstandings around money or plans. Double-check details and keep receipts.', ko: '쥐(子)와 양(未)이 해로 닿아요. 돈이나 약속을 두고 작은 오해가 생기기 쉬워요. 세부 사항을 한 번 더 확인하세요.' } },
      other: { tag: { en: 'Steady year', ko: '차분한 흐름' }, line: { en: 'No direct clash or combination with the Goat — the Fire above sets the tone, and the Goat’s earth keeps it grounded.', ko: '양(未)과 직접 부딪히거나 합하지는 않아요. 하늘의 정화(丁火) 기운이 한 해의 주제를 정하고, 양의 흙이 중심을 잡아 줍니다.' } }
    },

    // ─────────────────────────────────────────────────────────────
    //  Products (pay once, no subscription)
    // ─────────────────────────────────────────────────────────────
    products: [
      { id: 'forecast', price: '$4.99', was: '$6.99', tag: null },
      { id: 'story', price: '$7.99', was: '$9.99', tag: null },
      { id: 'art', price: '+$4.99', was: null, tag: null },
      { id: 'bundle', price: '$14.99', was: '$17.97', tag: 'best' }
    ],

    // ─────────────────────────────────────────────────────────────
    //  Korean direct-sales track (KO mode only) — 카톡 1:1 직판
    //  Used only when the app language is KO; EN keeps the Gumroad flow.
    // ─────────────────────────────────────────────────────────────
    koDirect: {
      kakaoUrl: 'https://open.kakao.com/o/sIsos82i',
      applyUrl: 'https://guswjd9929-bit.github.io/-/',
      goodsUrl: 'https://marpple.shop/kr/insaengspo',
      products: [
        {
          id: 'taste',
          title: '2027 맛보기 리포트',
          price: '9,900원',
          note: '라이트 · 약 5~6쪽 PDF',
          desc: '2027 정미년 핵심 총운과 키워드 3, 주의할 달 한눈에 보기 — 처음 보시는 분께.',
          cta: '맛보기 신청하기'
        },
        {
          id: 'full',
          title: '2027 정미년 풀 리포트',
          price: '19,900원',
          note: '스탠다드 · 약 10~12쪽 PDF',
          tag: 'best',
          desc: '총운 · 재물 · 직장/이직 · 연애/가정 + 상·하반기 흐름과 2027 12개월 가이드, 개운 팁까지.',
          cta: '풀 리포트 신청하기'
        },
        {
          id: 'compat',
          title: '커플 궁합 리포트',
          price: '14,900원',
          note: '2인 케미 · 약 8~10쪽 PDF',
          desc: '두 사람의 일간·일지 케미 점수, 연락·싸움 패턴, 서로 채워 주는 오행, 2027년 둘의 흐름과 그린·레드 플래그까지.',
          cta: '궁합 리포트 신청하기'
        },
        {
          id: 'couple',
          title: '커플 · 재회 궁합 리포트',
          price: '29,900원',
          note: '2인 분석 · 약 14쪽 PDF',
          desc: '두 사람의 속마음·끌림·연애 스타일 차이, 자주 싸우는 포인트와 2027 재회 타이밍.',
          cta: '궁합 신청하기'
        },
        {
          id: 'art',
          title: '맞춤 사주 아트 3종 세트 (옵션)',
          price: '+5,000원',
          note: '원본+카드형 6장 · 고해상도',
          desc: '원국 초상화 · 용신 개운 그림 · 2027 부적 — 내 사주에 맞춰 새로 그리는 3종.',
          cta: '아트 옵션 신청하기'
        }
      ]
    }
  };

  global.INSAENGSPO_CONTENT = CONTENT;
})(typeof window !== 'undefined' ? window : globalThis);
