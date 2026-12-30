(() => {
  const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let store = {}; try { store = JSON.parse(localStorage.getItem('gwiro') || '{}'); } catch {}
  const save = () => { try { localStorage.setItem('gwiro', JSON.stringify(store)); } catch {} };
  // 구판의 책갈피는 [장, 문단]이다. 서문은 화자와 장면에 맞추고, 본문은 합친 문단 수만큼 옮긴다.
  if (store.at?.length === 2) {
    const [chapter, old] = store.at;
    const prologue = [15, 16, 17, 18, 18, 19, 19, 20, 20, 21, 22, 23, 24, 24, 25, 26, 26, 27, 27, 28,
                      0, 1, 1, 1, 1, 1, 2, 3, 4, 5, 5, 6, 7, 8, 9, 10, 10, 11, 11, 13, 14, 14];
    const joined = [
      [], // 서문
      [9, 17, 23, 28, 31, 37, 60, 62, 81, 84, 88, 91], // 1장
      [1, 15, 36, 39, 40, 42, 46, 49, 61, 63, 65, 70, 72], // 2장
      [6, 23, 26, 37, 47, 55, 61, 66, 82], // 3장
      [2, 7, 13, 17, 22, 31, 33, 37, 41, 45, 55, 56, 61, 74, 104, 109, 111, 113], // 4장
      [5, 8, 9, 28, 35, 43, 57, 59, 73, 78, 82, 84, 109, 111, 119, 127, 131, 133, 135, 140, 149, 152, 155, 156, 162, 165, 167, 170, 177, 180, 183], // 5장
      [13, 30, 51, 75, 77, 112, 121, 123, 125, 139, 148, 156, 170, 175, 177], // 6장
    ];
    const index = chapter === 0 ? prologue[old] : old - (joined[chapter] || []).filter(p => p <= old).length;
    store.at = [chapter, index ?? 0, 2];
  }
  // 「흰 동백」에서 새 문단이 시작되는 자리를 이전 판의 문단 번호로 표시한다.
  if (store.at?.[0] === 1) {
    const remap = (version, starts) => {
      if (store.at[2] === version) {
        const index = starts.filter(n => n <= store.at[1]).length - 1;
        store.at = [1, index, version + 1];
      }
    };
    remap(2, [0, 1, 3, 4, 6, 7, 8, 10, 12, 14, 16, 21, 22, 25, 31, 33, 34,
              35, 38, 44, 53, 54, 56, 57, 64, 67, 71, 72, 73, 75, 78]);
    remap(3, [0, 3, 4, 6, 8, 10, 12, 13, 15, 16, 17, 19, 20, 21, 22, 23, 25, 26, 27, 29]);
  }
  // 2~6장은 앞 문단에 합쳐진 지문 수만큼 이전 판의 책갈피를 당긴다.
  const joinedByChapter = {
    2: [1, 2, 22, 34, 35, 36, 38, 39, 41, 44, 53, 54, 59],
    3: [1, 3, 4, 19, 20, 22, 23, 25, 26, 27, 32, 33, 43, 48, 49, 52, 53, 54, 55, 63, 69, 70, 72],
    4: [2, 6, 7, 9, 11, 13, 15, 16, 27, 30, 36, 39, 44, 47, 61, 73, 81, 83, 94],
    5: [5, 7, 38, 39, 51, 61, 66, 67, 68, 70, 71, 77, 78, 98, 104, 107, 108, 110, 115, 117, 120, 121, 127, 128, 130, 132, 135, 136, 139, 140, 143, 146, 148, 149, 151],
    6: [2, 5, 21, 27, 29, 36, 37, 41, 45, 54, 55, 58, 59, 64, 65, 67, 68, 70, 73, 74, 77, 78, 82, 85, 86, 91, 92, 94, 96, 101, 106, 107, 115, 116, 127, 129, 133, 134, 138, 143, 147, 148, 151, 152, 160, 162, 164],
  };
  if (store.at?.[2] === 2 && joinedByChapter[store.at[0]]) {
    const [chapter, old] = store.at;
    store.at = [chapter, old - joinedByChapter[chapter].filter(n => n <= old).length, 3];
  }
  // 이전 판의 문단 번호로 책갈피를 옮긴다. 같은 자리에 두 문단을 넣었으면 번호도 두 번 적는다.
  // [장, 이전 판, 앞 문단에 합친 번호, 새 문단이 앞에 들어간 번호]
  const remapBookmarks = (list) => list.forEach(([chapter, version, joined, inserted = []]) => {
    if (store.at?.[0] !== chapter || store.at[2] !== version) return;
    const old = store.at[1];
    const shift = inserted.filter(n => n <= old).length - joined.filter(n => n <= old).length;
    store.at = [chapter, old + shift, version + 1];
  });
  remapBookmarks([
    [2, 3, [2, 3, 9, 12, 25, 34, 39, 43, 50, 55]],
    [3, 3, [5, 10, 13, 14, 22, 26, 32, 33, 35, 37, 39, 40]],
    [4, 3, [1, 3, 4, 6, 9, 18, 47, 48, 65, 72, 73, 77]],
    [4, 4, [6, 7, 10, 11, 14, 17, 19, 21, 24, 29, 32, 41, 43, 46, 54, 58, 59, 67, 68, 70]],
    [5, 3, [7, 8, 10, 14, 18, 23, 26, 27, 33, 34, 40, 50, 54, 70, 73, 74, 76, 79, 82]],
    [5, 4, [], [66]],
    // 분량을 덜어 내며 사라진 문단
    [2, 4, [9, 10, 16, 17, 29, 30, 42, 43]],
    [3, 4, [7, 22, 23, 32, 33]],
    [4, 5, [10, 25, 26, 28, 34]],
    [5, 5, [15, 16, 26, 27]],
    [6, 3, [9, 11, 12, 14, 15, 31, 90, 91, 97, 98]],
    // 「여백」에서 지문을 묶고 아사기의 독백과 답장을 지우는 장면을 더했다.
    [5, 6, [5, 19, 24, 29, 32, 33, 38, 45, 49, 56, 58, 61, 75, 83, 87, 89, 92], [59, 59, 86]],
  ]);
  // 「돌아갈 곳」의 뒷부분을 새 장으로 떼어 냈다. 거기까지 읽은 책갈피는 새 장의 같은 문단으로 옮긴다.
  if (store.at?.[0] === 6 && store.at[2] === 4 && store.at[1] >= 109) store.at = [7, store.at[1] - 109 + [17, 33, 40, 45, 45, 45, 45, 45, 45, 45, 45, 45, 46, 46, 51].filter(n => n <= store.at[1] - 109).length, 2];
  // 「그다음 화요일」에서 타다시가 아사기를 붙잡는 대목을 늘렸다.
  remapBookmarks([[7, 2, [], [...Array(20).fill(9), 10]], [7, 3, [9, 15, 20, 25, 26, 30, 34, 37, 41, 44, 53, 54, 57, 62, 63, 65, 67, 69, 71, 77, 79, 82, 85, 92, 94]]]);
  // 종전 7장의 63번째 문단부터는 「그다음 화요일」의 첫 문단으로 이어진다.
  if (store.at?.[0] === 7 && store.at[2] === 4) {
    const k = store.at[1];
    store.at = k < 62 ? [7, k, 5] : [8, k - 62, 2];
  }
  // 8장 전문을 새로 썼으므로 이전 홑청 장면의 책갈피는 새 이야기의 첫 문단에서 연다.
  if (store.at?.[0] === 8 && store.at[2] === 2) store.at = [8, 0, 3];
  // 대사와 지문을 합친 문단으로 이전 책갈피를 옮긴다.
  remapBookmarks([
    [0, 2, [3, 7, 12, 21, 23, 28]],
    [1, 4, [17]],
    [2, 5, [5, 8, 15, 16, 18, 19, 25, 32, 34, 37]],
    [3, 5, [3, 5, 6, 18, 20, 22, 29, 31, 32]],
    [4, 6, [6, 14, 16, 17, 20, 22, 23, 27, 29, 31, 38, 39, 41, 44]],
    [5, 7, [7, 8, 10, 11, 14, 15, 16, 24, 26, 28, 32, 34, 39, 41, 42, 44, 45, 47, 62, 63, 81]],
    [6, 4, [1, 3, 5, 10, 12, 13, 15, 18, 19, 21, 22, 23, 26, 28, 29, 31, 32, 34, 36, 39, 40, 41, 43, 46, 48, 49, 53, 54, 55, 58, 59, 60, 67, 68, 71, 72, 76, 83, 85, 87, 88, 91, 92, 94, 98, 100, 101, 103, 105]],
    [7, 5, [2, 3, 6, 9, 12, 25, 36, 39, 42, 47, 51, 54, 56, 57]],
    [8, 3, [1, 3, 6, 11, 20]],
  ]);
  const bookmarkVersion = { 0: 3, 1: 5, 2: 6, 3: 6, 4: 7, 5: 8, 6: 5, 7: 6, 8: 4 };

  // 서랍 -------------------------------------------------------------
  const stage = $('.stage'), files = $$('.file'), front = $('.front'), back = $('#back'), n = files.length;
  const mains = files.filter((f) => f.classList.contains('chapter')), articles = mains.map((f) => $('article', f));
  const chapterOf = (f) => +f.dataset.ch, name = (i) => $$('.tab button span', mains[i]).slice(0, 2).map((x) => x.textContent).join(' ');
  let raised = -1, pinned = -1, wait = 0, saving = 0;
  const passed = new Set();

  // 접힌 글은 숨기되 페이지 내 찾기에는 걸리게 둔다
  const hide = (a) => { a.hidden = true; if ('onbeforematch' in a) a.setAttribute('hidden', 'until-found'); };
  const px = (el, prop) => parseFloat(getComputedStyle(el)[prop]);
  // calc와 dvh로 정한 치수를 실제 길이로 잰다
  const probe = $('.probe');
  const measure = (v) => { probe.style.height = v; return px(probe, 'height'); };

  // 뽑힌 파일은 위로, 그 앞의 파일과 표지는 필요한 만큼 아래로 비킨다
  function arrange() {
    const get = measure;
    const start = get('var(--start)'), tab = get('var(--tab)'), top = get('var(--top)'), peek = get('var(--peek)'), lip = get('var(--lip)');
    const H = stage.offsetHeight, unit = get('var(--step)'), y = (i) => start + i * unit, on = pinned >= 0 ? pinned : raised, at = scrollY;
    let up = 0, down = 0;
    if (pinned >= 0) {
      const next = pinned < n - 1 ? y(pinned + 1) - tab : H - lip;
      up = at + top - y(pinned); down = at + innerHeight - peek - next;
    } else if (raised >= 0) {
      const want = Math.min(innerHeight * .4, 330), to = Math.max(at + top, y(raised) - want + unit);
      const seen = (raised < n - 1 ? y(raised + 1) - tab : H - lip) - to;
      up = to - y(raised); down = Math.max(0, Math.min(want, 205) - seen);
    }
    // 위로 올라간 파일은 아래 묶음에서 빠지고, 그만큼 뒤의 파일이 당겨진다
    let gone = 0;
    files.forEach((f, i) => {
      const left = pinned >= 0 && i > on && passed.has(f), rest = left ? down + innerHeight : down - gone * unit; if (left) gone++;
      f.style.setProperty('--dy', (on < 0 ? 0 : i === on ? up : i > on ? rest : pinned < 0 ? 0 : at + top + tab + 8 - y(i)) + 'px');
      f.classList.toggle('raised', i === raised && pinned < 0);
      f.inert = pinned >= 0 && (i < pinned || left);
    });
    // 표지는 화면 아래에 붙어 있으므로, 파일을 밀어 본 만큼을 더해 제자리로 옮긴다
    front.style.setProperty('--dy', (on < 0 ? 0 : pinned < 0 ? down : Math.max(0, down - gone * unit + H - innerHeight - at)) + 'px');
  }
  const raise = (i) => { if (pinned >= 0 || raised === i) return; raised = i; arrange(); };

  function label() {
    if (pinned >= 0) back.textContent = '닫기';
    else if (store.at) { back.innerHTML = '<span>읽던 곳</span> '; back.append(name(store.at[0])); }
    back.hidden = pinned < 0 && !store.at;
  }

  function pin(i, para = +(files[i].dataset.p ?? -1), mark = para >= 0) {
    const f = files[i], c = chapterOf(f), page = $('.page', f), a = articles[c];
    if (pinned >= 0 && pinned !== i) release();
    clearTimeout(a.away); clearTimeout(wait);
    page.append(a); a.hidden = false; page.tabIndex = -1;
    pinned = i; raised = -1;
    root.classList.add('reading'); f.classList.add('pinned'); $('.tab button', f).setAttribute('aria-expanded', 'true');
    arrange(); label();
    const p = $$('.text p', a)[para];
    page.scrollTop = p ? spot(page, p) : 0;
    point(f, mark ? p : null);
    lay(f); page.focus({ preventScroll: true }); progress(); settle();
  }
  // 글은 파일이 서랍에 다 들어간 뒤 제 장으로 돌려놓는다
  function release() {
    const f = files[pinned], c = chapterOf(f), a = articles[c]; clearTimeout(saving);
    marks.forEach((m) => m.el.classList.remove('on')); passed.clear();
    f.classList.remove('pinned'); $('.tab button', f).setAttribute('aria-expanded', 'false'); $('.page', f).removeAttribute('tabindex');
    a.away = setTimeout(() => { hide(a); $('.page', mains[c]).append(a); }, 480);
    pinned = -1; root.classList.remove('reading'); return f;
  }
  function unpin() { if (pinned < 0) return; const f = release(); arrange(); label(); $('.tab button', f).focus({ preventScroll: true }); raised = -1; arrange(); settle(); }

  // 지나온 사물의 탭이 종이 뒤에서 솟아 위쪽에 차례로 쌓인다
  const trail = document.createElement('nav'); trail.className = 'trail'; trail.setAttribute('aria-label', '지나온 사물');
  let marks = [];
  function lay(f) {
    const ps = $$('.text p', f), own = files.filter((x) => x.dataset.p && x !== f && x.dataset.ch === f.dataset.ch);
    marks = own.map((x, k) => {
      const el = document.createElement('div'), label = $('.tab button', x), p = ps[+x.dataset.p];
      el.className = 'mark'; el.style.setProperty('--k', k); el.append($('.shape', x).cloneNode(true), label.cloneNode(true));
      const b = $('button', el); b.removeAttribute('aria-expanded'); b.setAttribute('aria-label', label.lastElementChild.textContent + ' 대목으로 돌아가기');
      b.addEventListener('click', () => { const page = $('.page', f); page.scrollTo({ top: spot(page, p), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); point(f, p); });
      return { el, p, x };
    });
    trail.style.setProperty('--m', Math.max(1, own.length - 1));
    trail.replaceChildren(...marks.map((m) => m.el)); f.append(trail); void trail.offsetWidth;
  }
  trail.addEventListener('click', (e) => e.stopPropagation());
  // 대목의 끝이 화면 가운데를 넘어가면 지나온 것으로 친다(막 연 장에서는 읽어 내린 만큼만). 장 끝에서는 남은 것도 모두.
  function pile(page) {
    const r = page.getBoundingClientRect(), line = r.top + Math.min(r.height / 2, page.scrollTop), end = page.scrollTop > 0 && page.scrollTop + page.clientHeight >= page.scrollHeight - 4;
    let moved = false;
    for (const { el, p, x } of marks) {
      const on = end || p.getBoundingClientRect().bottom < line; if (on === passed.has(x)) continue;
      moved = true; el.classList.toggle('on', on); on ? passed.add(x) : passed.delete(x);
    }
    if (moved) arrange();
  }
  const spot = (page, p) => page.scrollTop + p.getBoundingClientRect().top - page.getBoundingClientRect().top - 48;
  function point(f, p) { $$('.found', f).forEach((x) => x.classList.remove('found')); void f.offsetWidth; p?.classList.add('found'); }

  // 주소에 파일을 남겨 뒤로 가기로도 닫히게 한다
  const open = (i, para, mark) => {
    const url = '#' + files[i].id;
    pinned >= 0 ? history.replaceState(history.state, '', url) : history.pushState({ drawer: true }, '', url);
    pin(i, para, mark);
  };
  const close = () => { if (history.state?.drawer) history.back(); else { history.replaceState(null, '', location.pathname + location.search); unpin(); } };
  const route = () => {
    // 기존 홑청 탭 링크도 8장에서 연다.
    if (location.hash === '#ch7-4' && !$('#ch7-4')) history.replaceState(history.state, '', '#ch8-1');
    const i = files.findIndex((f) => '#' + f.id === location.hash);
    if (i < 0) unpin(); else if (i !== pinned) pin(i);
  };
  addEventListener('popstate', route);

  files.forEach((f, i) => {
    f.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(wait); wait = setTimeout(() => raise(i), 70); });
    f.addEventListener('focusin', (e) => { if (pinned < 0 && e.target.matches('.tab button:focus-visible')) raise(i); });
    f.addEventListener('click', (e) => { if (i !== pinned) open(i); else if (e.target.closest('.tab')) close(); });
    $('.panel', f).insertAdjacentHTML('beforeend', '<div class="thread" aria-hidden="true"></div>');
    $('.page', f).addEventListener('scroll', progress, { passive: true });
  });
  const lower = () => { clearTimeout(wait); wait = setTimeout(() => raise(-1), 90); };
  stage.addEventListener('pointerleave', lower); front.addEventListener('pointerenter', lower);
  stage.addEventListener('pointermove', (e) => { if (e.target === stage && raised >= 0) lower(); });
  stage.addEventListener('focusout', (e) => { if (!stage.contains(e.relatedTarget)) raise(-1); });

  articles.forEach((a, c) => {
    hide(a);
    a.addEventListener('beforematch', () => open(files.indexOf(mains[c]), -1));
    $('[data-close]', a).addEventListener('click', (e) => { e.stopPropagation(); close(); });
    $('[data-go]', a)?.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); open(files.indexOf(mains[c + 1])); });
  });
  back.addEventListener('click', () => { if (pinned >= 0) close(); else { const [c, k] = store.at; open(files.indexOf(mains[c]), k, false); } });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pinned >= 0) return close();
    // 서랍에서는 위아래 화살표로 파일을 한 장씩, Home과 End로 양 끝을 넘긴다
    const i = pinned < 0 ? files.indexOf(e.target.closest?.('.file')) : -1; if (i < 0) return;
    const to = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: n - 1 }[e.key];
    if (files[to]) { e.preventDefault(); $('.tab button', files[to]).focus(); }
  });

  // 장 끝에 닿아 잠깐 멈춘 뒤 한 번 더 밀면 다음 장이 열린다.
  // 읽어 내려온 힘(관성)이 남아 있는 동안은 넘기지 않고, 넘긴 뒤에도 그 힘이 새 장을 굴리지 않게 막는다.
  const REST = 350, PUSH = 60, SWIPE = 80;
  const atEnd = (page) => page.scrollTop + page.clientHeight >= page.scrollHeight - 2;
  const upcoming = () => pinned < 0 ? undefined : mains[chapterOf(files[pinned]) + 1];
  let lastWheel = -1e9, armed = false, pushed = 0, held = 0, finger = null;
  function onward() { const next = upcoming(); if (!next) return; armed = false; pushed = 0; held = performance.now(); next.style.removeProperty('--pull'); open(files.indexOf(next)); }
  addEventListener('wheel', (e) => {
    if (pinned < 0 || e.ctrlKey) return;
    const now = performance.now(), rested = now - lastWheel > REST; lastWheel = now;
    if (held) { if (!rested && now - held < 1500) return e.preventDefault(); held = 0; }
    if (e.deltaY <= 0 || !upcoming() || !atEnd($('.page', files[pinned]))) { armed = false; pushed = 0; return; }
    if (rested) { armed = true; pushed = 0; }
    if (!armed) return;
    pushed += e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1);
    if (pushed >= PUSH) { e.preventDefault(); onward(); }
  }, { passive: false });
  // 손가락: 끝에 닿은 채로 새로 밀어 올리면 다음 파일이 따라 올라오고, 충분히 밀고 놓으면 열린다
  const drop = () => { const f = finger; finger = null; if (f) { f.next.classList.remove('pulled'); f.next.style.removeProperty('--pull'); } return f; };
  addEventListener('touchstart', (e) => {
    drop(); if (e.touches.length !== 1 || !upcoming() || !e.target.closest?.('.page') || !atEnd($('.page', files[pinned]))) return;
    finger = { x: e.touches[0].clientX, y: e.touches[0].clientY, by: 0, next: upcoming() };
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (!finger) return; if (e.touches.length !== 1) return void drop();
    const up = finger.y - e.touches[0].clientY, side = Math.abs(finger.x - e.touches[0].clientX);
    finger.by = up > side ? up : 0;
    finger.next.classList.add('pulled'); finger.next.style.setProperty('--pull', Math.max(0, Math.min(finger.by * .5, 72)) + 'px');
  }, { passive: true });
  addEventListener('touchend', () => { const f = drop(); if (f && f.by >= SWIPE) onward(); });
  addEventListener('touchcancel', drop);
  // 키보드도 같다. 누르고 있는 동안의 반복 입력으로는 넘어가지 않는다
  let landed = 0;
  addEventListener('keydown', (e) => {
    if (pinned < 0 || e.defaultPrevented || !['ArrowDown', 'PageDown', ' '].includes(e.key) || e.shiftKey || e.target.closest?.('button,a,input')) return;
    const now = performance.now(), rested = now - landed > REST; landed = now;
    if (!e.repeat && rested && upcoming() && atEnd($('.page', files[pinned]))) { e.preventDefault(); onward(); }
  });

  // 읽은 만큼 자라는 실, 그리고 읽던 자리
  const current = () => { const page = $('.page', files[pinned]), y = page.getBoundingClientRect().top + 24; const ps = $$('.text p', page), k = ps.findIndex((p) => p.getBoundingClientRect().bottom > y); return { page, ps, k: k < 0 ? ps.length - 1 : k }; };
  function progress() {
    if (pinned < 0) return;
    const page = $('.page', files[pinned]), c = chapterOf(files[pinned]);
    files[pinned].style.setProperty('--read-to', page.scrollTop / Math.max(1, page.scrollHeight - page.clientHeight));
    pile(page);
    clearTimeout(saving);
    saving = setTimeout(() => {
      if (pinned < 0) return; const { k } = current();
      // 같은 장을 다시 열어 첫머리가 보이는 동안은 기존 책갈피를 덮어쓰지 않는다.
      if (k === 0 && store.at?.[0] === c && store.at[1] > 0) return;
      store.at = [c, k, bookmarkVersion[c] ?? 2]; save();
    }, 250);
  }

  // 넓은 화면의 여백: 원고의 문장들이 왼쪽에서 하나씩 밀려와 서로를 덮고, 오른쪽에는 돌아갈 곳만 남는다
  const roomy = matchMedia('(min-width:1080px) and (min-height:740px)');
  function flood() {
    if (!roomy.matches || $('.flood')) return;
    const lines = $$('.text p').flatMap((p) => p.textContent.replace(/[“”「」]/g, '').match(/[^.?!⋯]+[.?!]+/g) ?? []).map((t) => t.trim()).filter((t) => t.length > 7);
    const pick = () => lines[Math.floor(Math.random() * lines.length)];
    const box = document.createElement('div'); box.className = 'flood'; box.setAttribute('aria-hidden', 'true');
    // 먼저 닿는 몇 줄은 멀리까지 들어와 또렷이 읽히고, 뒤로 갈수록 촘촘히 쏟아진다. --r은 여백을 얼마나 채우는지
    const rows = Math.ceil(innerHeight / 18), all = [];
    for (let layer = 0; layer < 8; layer++) for (let k = 0; k <= rows; k++)
      all.push({ y: (k + Math.random() * .8 - .6) / rows, r: layer ? .08 + Math.random() * (.6 - layer * .045) : .42 + Math.random() * .5, order: Math.random() - (layer ? 0 : .12) });
    all.sort((a, z) => a.order - z.order).forEach(({ y, r }, k) => {
      const el = document.createElement('span'); let t = pick(); while (t.length < r * 46) t = pick() + ' ' + t;
      el.textContent = t; el.style.cssText = `top:${(y * 100).toFixed(2)}%;--r:${r.toFixed(3)};--at:${(3.8 * (k / all.length) ** .38).toFixed(2)}s`; box.append(el);
    });
    const one = document.createElement('p'); one.textContent = '돌아갈 곳.'; box.append(one);
    // 다 쌓이면 움직임을 걷어 화면이 가벼워지게 한다
    one.addEventListener('animationend', () => box.classList.add('settled'));
    stage.prepend(box);
  }
  roomy.addEventListener('change', flood);

  const tint = () => { $('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor; };
  for (const k of ['dark', 'big']) { const c = $('#' + k); c.checked = !!store[k]; root.classList.toggle(k, c.checked);
    c.addEventListener('change', () => {
      const spot = pinned >= 0 && current(), gap = spot && spot.ps[spot.k].getBoundingClientRect().top;
      store[k] = c.checked; root.classList.toggle(k, c.checked); save(); tint(); settle();
      if (spot && spot.page.scrollTop > 0) spot.page.scrollTop += spot.ps[spot.k].getBoundingClientRect().top - gap;
    }); }

  // 카세트 -----------------------------------------------------------
  // 유튜브는 마우스가 처음 움직이거나 재생을 누를 때 불러온다.
  const deck = $('#deck'), fold = $('.fold', deck), tape = $('.tape', deck), play = $('.play', deck), volume = $('.volume', deck), time = $('.time', deck);
  const wide = matchMedia('(min-width:1240px)');
  let player = null, ready = false, asked = false, ticking = 0;
  const unfold = (out) => {
    deck.classList.toggle('out', out); fold.setAttribute('aria-expanded', out);
    fold.setAttribute('aria-label', out ? '테이프 접기' : '배경 음악 테이프 펼치기');
    // 접힌 동안에는 작아진 단추가 눌리지 않고, 테이프 전체가 펼치는 단추가 된다
    tape.inert = !out;
  };
  const wind = () => {
    if (!ready) return;
    const now = Math.floor(player.getCurrentTime()); time.textContent = `${Math.floor(now / 60)}:${String(now % 60).padStart(2, '0')}`;
    const f = Math.min(1, player.getCurrentTime() / (player.getDuration() || 1)), r = (x) => Math.sqrt(.25 + .75 * x);
    deck.style.setProperty('--left', r(1 - f)); deck.style.setProperty('--right', r(f));
  };
  const spin = (on) => {
    deck.classList.toggle('playing', on); play.setAttribute('aria-label', on ? '멈춤' : '재생');
    clearInterval(ticking); if (on) ticking = setInterval(wind, 1000); wind();
  };
  // 파일로 직접 연 페이지나 막힌 네트워크에서는 유튜브로 가는 길을 남긴다
  const fail = () => { spin(false); play.disabled = false; $('.screen a', deck).hidden = false; time.textContent = '재생할 수 없음'; };
  function load() {
    if (location.protocol === 'file:') return fail();
    asked = play.disabled = true;
    window.onYouTubeIframeAPIReady = () => {
      player = new YT.Player('tube', {
        width: 320, height: 180, videoId: deck.dataset.video, host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, origin: location.origin },
        events: {
          onReady: () => { ready = true; play.disabled = false; player.setVolume(+volume.value); player.playVideo(); },
          onStateChange: ({ data }) => {
            if (data === YT.PlayerState.ENDED) { player.seekTo(0); player.playVideo(); }
            else if (data === YT.PlayerState.PLAYING) { settled(); spin(true); }
            else if (data === YT.PlayerState.PAUSED) spin(false);
          },
          onError: fail,
        },
      });
    };
    const api = document.createElement('script'); api.src = 'https://www.youtube.com/iframe_api';
    api.onerror = () => { api.remove(); fail(); }; document.head.append(api);
  }
  play.addEventListener('click', () => {
    const on = deck.classList.contains('playing'); settled(); store.quiet = on; save();
    if (!player) load(); else if (ready) on ? player.pauseVideo() : player.playVideo();
  });
  // 마우스가 움직이면 틀어 본다. 브라우저가 소리를 막으면 어디든 처음 누르는 순간에 시작한다.
  // 직접 멈춘 사람에게는 다시 재생을 누를 때까지 저절로 틀지 않는다.
  const nudges = ['pointermove', 'pointerdown', 'click', 'keydown'];
  function nudge(e) {
    if (play.contains(e.target)) return;
    if (!asked) { asked = true; load(); } else if (ready && e.type !== 'pointermove') player.playVideo();
  }
  function settled() { nudges.forEach((t) => removeEventListener(t, nudge, true)); }
  if (!store.quiet && location.protocol !== 'file:') nudges.forEach((t) => addEventListener(t, nudge, { capture: true, passive: true }));
  const level = () => volume.style.setProperty('--v', volume.value);
  volume.value = store.volume ?? 50; level();
  volume.addEventListener('input', () => { level(); if (ready) player.setVolume(+volume.value); store.volume = +volume.value; save(); });
  fold.addEventListener('click', () => { const out = !deck.classList.contains('out'); unfold(out); if (!covers()) { store.folded = !out; save(); } });
  // 펼친 테이프가 글을 가리는 자리에서는 스스로 접히고, 자리가 나면 마지막에 고른 대로 돌아온다
  const covers = () => pinned < 0 ? !wide.matches : $('.text', files[pinned]).getBoundingClientRect().right > deck.getBoundingClientRect().right - tape.offsetWidth;
  function settle() { unfold(!store.folded && !covers()); }
  addEventListener('pointerdown', (e) => { if (!deck.contains(e.target) && covers()) unfold(false); });
  // 휴대폰은 주소창이 숨을 때도 resize가 오므로 너비가 바뀔 때만 다시 살핀다
  let across = innerWidth; addEventListener('resize', () => { if (innerWidth !== across) { across = innerWidth; settle(); } });

  // 인쇄할 때는 글을 모두 제 장으로 돌려놓는다
  addEventListener('beforeprint', () => articles.forEach((a, c) => $('.page', mains[c]).append(a)));
  addEventListener('afterprint', () => { if (pinned >= 0) $('.page', files[pinned]).append(articles[chapterOf(files[pinned])]); });

  addEventListener('resize', arrange);
  addEventListener('scroll', () => { if (pinned >= 0) arrange(); }, { passive: true });
  arrange(); label(); tint(); route(); flood(); settle();
})();
