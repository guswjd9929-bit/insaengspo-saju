# 인생스포 · Insaengspo — Korean Saju global web app (PWA)

`인생스포`(Insaengspo)의 0원 한/영 글로벌 사주 웹앱(PWA) MVP입니다.
순수 HTML/CSS/JS 정적 파일만으로 동작하며, 빌드 도구·유료 API·외부 DB·서버 저장이 없습니다.
사주 계산은 전부 브라우저 안에서 이뤄지고, 어떤 개인정보도 서버로 보내지 않습니다.

## 파일 구조

```
pwa/
├── index.html          # 화면 마크업 (홈 / 결과 / 모달 / 푸터)
├── styles.css          # 딥네이비 #0B1020 · 샴페인 골드 #D8B46A · 크림 #F7F3EA 테마
├── app.js              # UI 상태·언어 토글(EN 기본/한), 폼 검증, 렌더링, 모달, URL 해시
├── saju-engine.js      # 만세력 4기둥 엔진 (절기·입춘·23시 자시·진태양시·오행·십신)
├── content-i18n.js     # EN/KO 카피 (일간 10종 스토리, 2027 정미년, 오늘의 한 줄, 상품, 면책)
├── share-card.js       # 1080×1920 9:16 공유 카드 Canvas 렌더러
├── config.js           # Gumroad 상품 URL · 라이선스 검증 엔드포인트 · 데모 키
├── manifest.json       # PWA 매니페스트 (standalone, theme #0B1020)
├── sw.js               # 오프라인 앱 셸 서비스 워커 (cache-first)
├── icons/
│   ├── icon-192.png
│   ├── icon-512.png
│   └── apple-touch-icon.png
├── assets/art/                      # Custom Saju Art 3-Pack 샘플 6장 (720×1280 WebP, 중립 파일명)
│   ├── art-editorial-01..03.webp    # Warm Editorial 세트 — ① Natal Portrait ② Element Balance ③ 2027 Talisman
│   └── art-mystic-01..03.webp       # Deep Mystic 세트 — ① ② ③
└── fonts/
    ├── fonts.css
    ├── CormorantGaramond-*.woff2   # 영문 디스플레이 세리프 (latin subset)
    └── Inter-*.woff2               # 본문 산세리프 (latin subset)
```

한글·한자는 기기 시스템 폰트로 폴백합니다(Apple SD Gothic Neo / Noto Sans·Serif CJK KR / Malgun Gothic).

## 로컬에서 실행

```bash
cd saju-app-global/pwa
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 열기 (서비스 워커는 localhost/https에서만 등록)
```

## 기능 요약

- **입력**: 양력 생년월일 · 태어난 시각(모름 체크 시 3기둥) · 출생지(15개 도시, 표준 UTC 오프셋/경도) · 진태양시 보정 토글 · 서머타임 체크
- **무료 결과**: 4기둥 카드(한자 숨김 기본 + `Show Hanja / 한자 보기` 토글) · 일간 스토리 카드(10종) · 오행 레이더+막대(SVG) · 2027 정미년 맛보기 · 오늘의 한 줄 · 9:16 공유 카드 PNG 저장
- **유료 전환(구독 없음, 한 번 결제)**: 2027 정미년 총운($4.99 런칭/정가 $6.99) · 평생사주 풀 스토리($7.99/$9.99) · 사주 아트 3종(+$4.99) · 컴플리트 번들($14.99, BEST VALUE)
- **사주아트 갤러리**: 홈 하단과 결과 화면(Shop 앞)에 `Custom Saju Art 3-Pack (+$4.99)` 전용 섹션 — 실제 샘플 2세트(Warm Editorial · Deep Mystic)의 3종 카드(원국 초상화 · 개운 아트 · 2027 부적), 탭하면 라이트박스(‹ ›/←→), 화풍 3종 × 용도 3종 선택, 일간이 자동 반영되는 실시간 선택 요약. `Order Custom 3-Pack — $4.99`는 `config.gumroad.art`가 있으면 `?style=&format=&dm=` 파라미터를 붙여 Gumroad를 열고 요약을 클립보드에 복사, 없으면 데모 주문 요약 모달을 띄웁니다(요약 복사 버튼 포함).
- **잠금 해제**: `Have a license key?` 모달 → `config.workerVerifyUrl`이 있으면 `POST {license_key}`로 검증(`refunded`·`chargebacked` 거부), 없으면 데모 키(`INSAENGSPO-DEMO`)로 미리보기
- **개인정보**: 결과는 URL 해시(`#/r/<base64url>`)에만 담기고 서버 전송·저장 없음. 계정 없음.
- **면책 고지**: 하단·상품 카드·공유 카드에 `For reflection and entertainment purposes only. Not medical, legal, or financial advice.`(한글 병기)

## 만세력 계산 규칙 (화면 「How we calculate」에 동일 표기)

| 항목 | 규칙 |
|---|---|
| 년주 | 입춘(태양 황경 315°)에서 변경 (1월 1일 아님) |
| 월주 | 12절기 경계(입춘·경칩·청명·입하·망종·소서·입추·백로·한로·입동·대설·소한), 五虎遁 |
| 일주 | 율리우스일(JDN) 기반, 2000-01-01 = 戊午 기준 |
| 시주 | 2시간 지지, 자시는 23:00 시작 · **23:00에 일주가 다음 날로 넘어감**, 五鼠遁 |
| 진태양시(선택) | 시계 시각 + (출생지 경도 − 표준 자오선)×4분 + 균시차. 시주에만 적용 |
| 절기 시각 | 寿星天文历(ShouXing) 태양 황경 코어(lunar-javascript MIT 기반 발췌) — 1920~2035년 초 단위 정확도 |
| 음력 | 미지원 (양력만) |
| 과거 서머타임 | 자동 적용 안 함 — 사용자가 체크 |

검증 스크립트: `../tests/run_engine_tests.py` (62개 케이스, KASI 절기 시각 대비 최대 오차 1분),
`../tests/qa_screenshots.py` (브라우저 검수·스크린샷), `../tests/qa_audit.py` (오버플로 0), `../tests/qa_license_flow.py` (결제/라이선스 배선),
`../tests/qa_art_gallery.py` (사주아트 갤러리 EN/KO·라이트박스·주문 모달·오프라인 캐시 검수, `art_*.png`).

## 실결제 연결 (config.js만 수정)

```js
window.INSAENGSPO_CONFIG = {
  gumroad: {
    forecast: 'https://<your>.gumroad.com/l/2027-forecast',
    story:    'https://<your>.gumroad.com/l/full-story',
    art:      'https://<your>.gumroad.com/l/saju-art',
    bundle:   'https://<your>.gumroad.com/l/bundle'
  },
  workerVerifyUrl: 'https://<your-worker>.workers.dev/verify',
  demoKey: 'INSAENGSPO-DEMO',
  siteUrl: 'https://<your>.github.io/<repo>/'
};
```

Cloudflare Worker가 받는 응답 계약:

```json
{ "success": true, "refunded": false, "chargebacked": false }
```

(자세한 배포 2단계 체크리스트는 `../DEPLOY_CHECKLIST.md` 참고)
