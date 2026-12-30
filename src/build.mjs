// node src/build.mjs  →  index.html
import { readFileSync, writeFileSync } from 'node:fs';
import { items } from './items.mjs';
const here = new URL('.', import.meta.url);
const md = readFileSync(new URL('manuscript.md', here), 'utf8').replace(/\r/g, '');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const hanja = (s) => esc(s).replace(/([가-힣])([\u4e00-\u9fff]+)/g, '$1<span class="hj" lang="ko-Hani">$2</span>').replace(/⋯+/g, '<span class="el">$&</span>');

const paragraphs = (text) => text.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
const chapters = md.split(/^## /m).slice(1).map((c, i) => {
  const [head, ...rest] = c.split('\n'); const [num, title] = head.split(' · ').map((x) => x.trim());
  // 서문은 한 장에 두 독백을 싣는다. 문단 순서는 좁은 화면과 읽던 위치 복원에도 그대로 쓰인다.
  const [body, ...speakers] = rest.join('\n').split(/^### /m);
  const voices = speakers.map((s) => {
    const [name, ...lines] = s.split('\n');
    return { name: name.trim(), paras: paragraphs(lines.join('\n')) };
  });
  const paras = voices.length ? voices.flatMap((v) => v.paras) : paragraphs(body);
  return { i, num, title, paras, voices };
});
// 다섯째 장의 「」는 두 사람이 주고받는 문자다. 순서대로 보낸 쪽을 표시한다.
const sender = ['a', 'a', 't', 'a', 't'];
let m = 0;
// 대사도 한 문단씩 유지해야 읽던 대목으로 정확하게 돌아올 수 있다.
const speechClass = (p) => /^(?:“[^“”]*”|「[^「」]*」)$/.test(p) ? ' class="speech"' : '';
const para = (p, ch) => ch.i === 5 && /^「.*」$/.test(p) ? `<p class="msg ${sender[m++]}">${hanja(p)}</p>` : `<p${speechClass(p)}>${hanja(p)}</p>`;
const chapterText = (ch) => {
  const render = (ps) => ps.map((p) => para(p, ch)).join('\n');
  if (!ch.voices.length) return render(ch.paras);
  return ch.voices.map((v) => `<section class="voice">
<h3>${esc(v.name)}</h3>
${render(v.paras)}
</section>`).join('\n');
};
const chapterTitle = (ch) => esc(ch.title).replace(/^(.+) × (.+)$/, '<span>$1</span> <span class="cross">×</span> <span>$2</span>');

// 파일을 살짝 뽑았을 때 비치는 글귀. 사물은 그 말이 나오는 문장, 장은 첫머리를 보인다.
const sentences = (p) => p.replace(/[“”「」]/g, '').match(/[^.?!]+[.?!]+|[^.?!]+$/g).map((x) => x.trim());
const excerpt = (list, k) => { let t = list[k]; while (t.length < 46 && list[++k]) t += ' ' + list[k]; return t; };

const files = chapters.flatMap((ch) => {
  const own = items.filter(([c]) => c === ch.i).map(([, name, key]) => {
    const p = ch.paras.findIndex((x) => x.includes(key));
    if (p < 0) { console.warn('원고에서 찾지 못해 뺀 파일: ' + ch.title + ' / ' + name); return null; }
    const list = sentences(ch.paras[p]);
    return { ch, name, p, quote: excerpt(list, Math.max(0, list.findIndex((x) => x.includes(key)))) };
  }).filter(Boolean).sort((a, z) => a.p - z.p);
  return [{ ch, quote: excerpt(sentences(ch.paras.find((x) => x.length > 30)), 0) }, ...own];
});

// 탭의 윤곽. 어깨가 길게 흘러내려 옆 탭의 어깨와 맞물린다. 긴 탭(서문)은 어깨만 같은 길이로 둔다.
// 둘째 획은 탭 밑으로 비치는 파일의 윗선을 덮는다.
const tabShape = (w) => `<svg class="shape" viewBox="0 0 ${w} 36" preserveAspectRatio="none" aria-hidden="true"><path d="M0 35.5C5 35.5 8 34 11 30.5L29 6.5C33 2 37 .5 43 .5H${w - 43}C${w - 37} .5 ${w - 33} 2 ${w - 29} 6.5L${w - 11} 30.5C${w - 8} 34 ${w - 5} 35.5 ${w} 35.5"/><path stroke="none" d="M7 35.2H${w - 7}V37.2H7z"/></svg>`;
const article = (ch) => { const next = chapters[ch.i + 1]; return `<article id="body${ch.i}"${ch.voices.length ? ' class="duet"' : ''}>
<header class="opening" aria-hidden="true"><p><span class="num" lang="ko-Hani">${ch.num}</span> ${chapterTitle(ch)}</p></header>
<div class="text">
${chapterText(ch)}
</div>
<nav class="turn" aria-label="장 이동"><button type="button" data-close>파일 덮기</button>${next ? `<a href="#ch${next.i}" data-go="${next.i}" aria-label="다음 장, ${esc(next.title)}"><small>다음 장</small><strong><span lang="ko-Hani">${next.num}</span> ${esc(next.title)}</strong></a>` : ''}</nav>
</article>`; };

// 천천히 읽는 속도(1분에 500자)로 어림한 시간
const minutes = (ch) => Math.max(1, Math.round(ch.paras.join('').length / 500));

// 배경 음악. 곡을 바꾸려면 여기의 유튜브 주소 끝 id와 라벨만 고친다. square는 정사각 앨범 표지만 나오는 영상일 때 켠다.
const bgm = { id: 'mNzDM8SLGXY', title: 'FOOL', artist: '羊文学', lang: 'ja', square: true };
// 감긴 테이프의 결. 가는 동심원을 촘촘히 겹친다
const reel = (x, side) => `<g transform="translate(${x} 93)"><g class="wound ${side}"><circle r="41" class="film"/>${[38, 35, 32, 29, 26, 23].map((r) => `<circle r="${r}" class="groove"/>`).join('')}</g><g class="hub"><circle r="10" class="core"/><path class="line" d="M0-10V-5.5M8.66 5L4.76 2.75M-8.66 5L-4.76 2.75"/></g></g>`;
const cassette = `<div class="deck" id="deck" data-video="${bgm.id}">
    <button type="button" class="fold" aria-expanded="false" aria-controls="tape"><span>테이프 접기</span></button>
    <section class="tape" id="tape" aria-label="배경 음악, ${esc(bgm.title)}">
      <svg class="shell" viewBox="0 0 296 186" aria-hidden="true">
        <clipPath id="pane"><rect x="12" y="42" width="272" height="102" rx="3"/></clipPath>
        <rect class="body" x=".5" y=".5" width="295" height="185" rx="7"/>
        <g clip-path="url(#pane)"><rect class="well" x="12" y="42" width="272" height="102"/>${reel(bgm.square ? 57.5 : 40, 'supply')}${reel(bgm.square ? 238.5 : 256, 'takeup')}</g>
        <path class="seam" d="M34 185.5L42 152.5H254L262 185.5"/>
        ${[[14, 173], [282, 173]].map(([x, y]) => `<circle class="seam" cx="${x}" cy="${y}" r="2.5"/>`).join('')}
      </svg>
      <p class="song"><span>${esc(bgm.title)}</span><small lang="${bgm.lang}">${esc(bgm.artist)}</small></p>
      <div class="screen${bgm.square ? ' square' : ''}"><img src="https://i.ytimg.com/vi/${bgm.id}/mqdefault.jpg" alt="" width="160" height="90"><div id="tube"></div><a href="https://youtu.be/${bgm.id}" target="_blank" rel="noopener" hidden>유튜브에서 듣기</a></div>
      <div class="keys"><button type="button" class="play" aria-label="재생"><svg viewBox="0 0 12 12" aria-hidden="true"><path class="go" d="M2.5 1L11 6L2.5 11z"/><path class="stop" d="M2.5 1H4.5V11H2.5zM7.5 1H9.5V11H7.5z"/></svg></button><span class="time">0:00</span><input type="range" class="volume" min="0" max="100" value="50" aria-label="음량"></div>
    </section>
  </div>`;

let side = 0;
const drawer = files.map((f, i) => {
  const { ch } = f, main = !f.name;
  if (main) side = 0; else side++;
  const cls = main ? 'chapter' + (ch.voices.length ? ' wide' : '') : side % 2 ? 'right' : 'middle';
  const label = main ? `<span lang="ko-Hani">${ch.num}</span><span>${chapterTitle(ch)}</span>` : `<span>${esc(f.name)}</span>`;
  const tag = main ? 'h2' : 'div';
  return `
<section class="file ${cls}" id="${main ? `ch${ch.i}` : `ch${ch.i}-${side}`}" style="--i:${i}" data-ch="${ch.i}"${main ? '' : ` data-p="${f.p}"`}>
<${tag} class="tab">${tabShape(ch.voices.length && main ? 300 : 160)}<button type="button" aria-expanded="false"${main ? '' : ` aria-label="${esc(f.name)}, ${esc(ch.title)}에서"`}>${label}</button></${tag}>
<div class="panel">
<div class="peek" aria-hidden="true"><p class="quote">${hanja(f.quote)}</p><p class="from">${main ? `약 ${minutes(ch)}분` : `<span lang="ko-Hani">${ch.num}</span> ${esc(ch.title)}에서`}</p></div>
<div class="page">${main ? article(ch) : ''}</div>
</div>
</section>`;
}).join('');

writeFileSync(new URL('../index.html', here), `<!doctype html>
<html lang="ko" style="--n:${files.length}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>미아迷兒의 귀로</title>
<meta name="description" content="명계에는 낮이 없다. 길을 잃은 두 소년이 돌아갈 곳을 찾기까지의 이야기.">
<meta property="og:title" content="미아迷兒의 귀로"><meta property="og:type" content="article">
<meta property="og:description" content="명계에는 낮이 없다. 길을 잃은 두 소년이 돌아갈 곳을 찾기까지의 이야기."><meta property="og:url" content="https://sw33the.github.io/Homeward-the-Lost-Child/">
<meta property="og:image" content="https://sw33the.github.io/Homeward-the-Lost-Child/preview.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="서랍에 꽂힌 서류철과 제목 미아迷兒의 귀로"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#e0dfdd">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%231b1b1e' stroke='%23e0dfdd' stroke-width='2' d='M3 28V9h3l2-5h10l2 5h9v19z'/%3E%3C/svg%3E">
<script>document.documentElement.classList.add('js');try{var o=JSON.parse(localStorage.getItem('gwiro')||'{}');if(o.dark)document.documentElement.classList.add('dark');if(o.big)document.documentElement.classList.add('big')}catch(e){}</script>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="bar">
  <button type="button" id="back" hidden></button>
  <fieldset class="opts"><legend>보기 옵션</legend>
    <label><input type="checkbox" id="dark"> 어둡게</label><label><input type="checkbox" id="big"> 크게</label></fieldset>
  ${cassette}
</header>
<main class="stage">
<div class="front">
  <h1>미아<span class="hj" lang="ko-Hani">迷兒</span>의 귀로</h1>
</div>
${drawer}
</main>
<div class="probe" aria-hidden="true"></div>
<script src="script.js"></script>
</body>
</html>
`);
console.log(chapters.map((c) => `${c.num} ${c.title} ${c.paras.length}`).join('\n'));
