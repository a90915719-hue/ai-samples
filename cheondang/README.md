# 천당 가고 · 천당 가게

반려동물 사진 스튜디오 & 펫 부티크 「천당 가고 · 천당 가게」의 공식 페이지입니다.
GitHub Pages로 열리는 정적 사이트이며, 빌드 과정 없이 HTML 한 장으로 움직입니다.

- 라이브: https://a90915719-hue.github.io/ai-samples/cheondang/

## 폴더

```
index.html            페이지 전체 (글은 모두 이 파일 안에 있습니다)
assets/site.css       디자인
assets/site.js        음성 재생 · 숏폼 카드 · 문의 문장 만들기
assets/img/           사진 (하키와 양양, 안내 비서 지우)
assets/audio/         음성 안내 mp3 3편
```

## 채우는 곳

### 1. 인스타그램 주소

`assets/site.js` 맨 위:

```js
var SITE = { instagram: 'https://www.instagram.com/____________/' };
```

비어 있으면 화면에 `주소 준비 중`으로 표시됩니다.

### 2. 쇼츠 · 릴스 영상 링크

`index.html`의 숏폼 카드에서 `data-video=""` 안에 영상 주소를 넣습니다.

```html
<button type="button" class="hit" data-video="https://www.youtube.com/shorts/XXXX" ...>
```

비어 있으면 카드를 눌렀을 때 "영상 링크 연결 예정" 안내가 뜹니다.

### 3. 상품 태그 (쿠팡 파트너스 · 제휴 링크)

같은 카드 안의 상품 태그 `data-link=""`에 링크를 넣으면, 태그를 누를 때 새 창으로 연결됩니다.

```html
<button type="button" class="ptag"
        data-link="https://link.coupang.com/a/XXXX"
        data-name="크림 퀼팅 패딩" data-shop="쿠팡 파트너스">…</button>
```

`data-name`은 태그에 보이는 상품명, `data-note`는 안내창에 나오는 한 줄 설명입니다.

### 4. 사진 · 음성 교체

같은 파일 이름으로 `assets/img/`, `assets/audio/`에 넣으면 그대로 바뀝니다.
사진은 세로 4:5(1100×1375) 또는 9:16(720×1280), 음성은 mp3를 권장합니다.

### 5. 쇼룸 사진 규칙

네 개의 방은 각각 사진 4장으로 채웁니다 — 대표 컷 1장(4:3) + 작은 컷 3장(1:1).

```html
<button type="button" class="room-shot room-shot--main"
        data-shot="assets/img/room-food-1.jpg" data-cap="사료 · 간식 1">
  <img src="assets/img/room-food-1.jpg" width="900" height="1125" loading="lazy" alt="…">
</button>
```

사진을 누르면 `#shotbox` 확대 보기가 열립니다. 파일 이름 `room-{food|wear|toy|living}-{1..4}.jpg`를 그대로 두면
사진만 바꿔 넣어도 됩니다.

### 6. 소리 출처

- 말풍선 소리 `assets/audio/haki-bark.mp3`, `yang-meow.mp3` — 효과음은 Mixkit(Mixkit License, 무료·출처 표기 불필요),
  인사말 음성은 edge-tts(ko-KR-SunHiNeural)로 만들었습니다. 지우의 안내 음성과는 겹치지 않게 서로 멈춥니다.
- 방 사진 `assets/img/room-*.jpg` — `images` 명령으로 생성한 스튜디오 컷이며, 3·4번 컷은 1·2번 컷을 잘라 만든 상세 컷입니다.

## 원칙

- 판매하지 않는 상품의 가격·후기를 표시하지 않습니다.
- 확인되지 않은 업체명·전화번호를 넣지 않습니다.
- 장례 안내는 「동물보호법」 제69조와 국가동물보호정보시스템(animal.go.kr) 목록을 근거로 합니다.
