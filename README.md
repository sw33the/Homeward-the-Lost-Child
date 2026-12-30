# 미아迷兒의 귀로

`index.html`을 열면 바로 읽을 수 있는 정적 페이지입니다.

- `src/manuscript.md`: 원고. 고친 뒤 `node src/build.mjs`를 실행하면 `index.html`이 다시 만들어집니다.
- `src/items.mjs`: 서랍에 꽂는 사물 파일 목록 (탭 이름과 원고에서 찾을 말)
- `style.css`, `script.js`: 화면과 동작
- `preview.png`: 링크를 공유할 때 뜨는 미리보기 이미지 (1200×630)

배경 음악은 `src/build.mjs`의 `bgm`에서 바꿉니다. 유튜브 규칙 때문에 `index.html`을 파일로 바로 열면 재생되지 않고, 웹 주소(GitHub Pages 등)로 열어야 들립니다.

`index.html`은 자동으로 만들어지므로 직접 고치지 않습니다.
