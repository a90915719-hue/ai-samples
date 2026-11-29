# premium-web-kit — 프리미엄 홈페이지 3종 + 말하는 AI 안내원

숨고·크몽·직접 영업에 바로 쓰는 업종별 원페이지 시안 3종입니다.
모두 **그대로 배포해서 쓸 수 있는 HTML·CSS·JS**이고, 외부 라이브러리가 없습니다.

**배포 주소 (2026-11-30 게시)**
- 3종 소개·가격: https://a90915719-hue.github.io/ai-samples/premium/
- 숨고 제출용(연락처 없음): https://a90915719-hue.github.io/ai-samples/premium/index-soomgo.html
- ① 병원: https://a90915719-hue.github.io/ai-samples/premium/clinic/
- ② 전문직: https://a90915719-hue.github.io/ai-samples/premium/pro/
- ③ 로컬: https://a90915719-hue.github.io/ai-samples/premium/local/

GitHub `a90915719-hue/ai-samples` 저장소의 `premium/` 폴더가 원본입니다 (커밋 `cddf28e`).

```
premium-web-kit/
├─ index.html               ← 3종 소개·가격·문의 (영업용 대표 페이지)
├─ index-soomgo.html        ← 숨고 제출용 (외부 연락 버튼 제거)
├─ clinic/                  ← ① 병원·한의원·클리닉 (화이트 + 딥그린)
├─ pro/                     ← ② 노무·세무·법무·컨설팅 (아이보리 + 잉크, 에디토리얼)
├─ local/                   ← ③ 미용실·카페·공방 (크림 + 테라코타)
│   ├─ index.html · assistant.js · ui.js · manifest.json · sw.js · icon-*.png
├─ assets/img/              ← 생성 이미지(시안용) + 미리보기 썸네일
├─ preview/                 ← 390px / 1280px 검수 스크린샷, 촬영 스크립트
└─ soomgo_pitch_templates.md ← 숨고·크몽 견적 문구 모음
```

## 시안별 구성

| 시안 | 톤 | 섹션 |
|---|---|---|
| ① `clinic` 온유한의원 | 화이트 + 딥그린 + 브라스, 명조 | 히어로 · 진료 철학 · 진료 분야 6 · 의료진 · 진료시간/약도 · FAQ · 예약 폼 |
| ② `pro` 기준 파트너스 | 아이보리 + 잉크 + 옥스블러드, 매거진 | 히어로 · 스탠스 · 자문 4 · 해결 사례 3 · 절차 4 · 파트너 · 상담 폼 · FAQ |
| ③ `local` 살롱 여름 | 크림 + 테라코타 + 세이지 | 히어로 · 시그니처 · 메뉴판 · 공간 · 디자이너 · 예약 3단계 · 오시는 길 · FAQ |

## 공통 기능

- **말로 듣는 AI 안내원** — 우측 하단 위젯. 버튼 질문 + 마이크로 말해서 질문 → `speechSynthesis`로 음성 안내, 자막 동기화.
- **1초 앱(PWA)** — `manifest.json` + `sw.js`. 안드로이드 크롬에서 "홈 화면에 추가" 프롬프트, iOS는 안내 문구 표시.
- **반응형** — 390px(휴대폰) / 768px(태블릿) / 1280px(데스크톱) 구간별 설계. `preview/`에 검수 스크린샷.
- **접근성** — 시맨틱 마크업, `aria-expanded`/`aria-live`, ESC 닫기, `prefers-reduced-motion` 대응.
- **폼** — 시안에서는 실제 전송되지 않고 안내 문구만 표시. 실서비스에서는 폼 액션만 연결하면 됩니다.

## 문구·브랜드 바꾸는 곳

1. **AI 안내원** — 각 `index.html` 맨 아래 `window.AI_ASSISTANT` 설정
   - `name`, `greeting`, `qa[]`(질문 라벨 · 인식 키워드 · 답변) 만 고치면 됩니다.
   - 답변은 **한 문장에 40~60자**가 음성으로 듣기 좋습니다.
2. **색** — 각 파일 `<style>` 맨 위 `:root` 변수 (`--green`, `--terra`, `--ox` 등)
3. **사진** — `assets/img/`의 파일을 같은 이름으로 바꾸면 그대로 반영됩니다.
4. **연락처** — `041-000-0000`, `불당대로 000` 같은 예시 값을 실제 값으로 바꿉니다.

## 배포

GitHub Pages 기준 (이미 `a90915719-hue/ai-samples` 저장소 사용 중):

```bash
cp -r premium-web-kit /path/to/ai-samples/premium
cd /path/to/ai-samples && git add premium && git commit -m "프리미엄 홈페이지 3종 추가" && git push
# → https://a90915719-hue.github.io/ai-samples/premium/
```

## 알아둘 점 (실제 손님 앞에서 확인할 것)

- **음성 인식(마이크)** 은 크롬·안드로이드에서 잘 됩니다. **iOS 사파리는 미지원**이라 "말로 묻기" 대신 질문 버튼을 안내합니다. 위젯이 자동으로 안내 문구를 띄웁니다.
- **음성 안내(TTS)** 는 기기에 설치된 한국어 음성을 씁니다. 음성이 없으면 자막으로 안내합니다.
- 마이크와 PWA 설치는 **HTTPS에서만** 동작합니다. `file://`로 열면 버튼 질문만 됩니다(검수는 이 상태로도 가능).
- 시안의 **브랜드·인물·가격·수치·사례는 전부 예시**입니다. 실제 사이트에는 확인된 값만 넣습니다.
- 의료 시안은 의료법 제56조 때문에 **원장 확인 없이 문구를 확정하지 않습니다.**

## 검수 기록

`preview/` 참고 — 390px·1280px 전체 페이지 캡처, 섹션 캡처, 위젯 동작 캡처.
다시 찍으려면: `LD_LIBRARY_PATH=... python3 preview/shoot.py <site> <file-url> <tag>`
