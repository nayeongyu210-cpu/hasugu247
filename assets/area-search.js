(() => {
  const form = document.querySelector('.area-form');
  const input = form.querySelector('input');
  const results = document.querySelector('.area-results');
  let index, timer, generation = 0;
  const compact = value => value.normalize().replace(/[\s·.-]/g, '');
  function loadAreas() {
    if (!index) index = fetch('/api/router?kind=areas').then(response => {
      if (!response.ok) throw Error('areas');
      return response.json();
    }).then(rows => rows.map(([key, label, aliases]) => ({
      key, label, full: compact(label), last: compact(label.split(' ').pop()),
      terms: (label + ' ' + aliases).normalize(),
      prefixes: label.split(' ').slice(0,-1).flatMap(x => [x,x.replace(/[시군구]$/, '')])
    }))).catch(() => { index = null; return null; });
    return index;
  }
  function rank(area, query, words) {
    if (area.full === query) return 0;
    if (area.last === query) return 1;
    if (area.full.endsWith(query)) return 2;
    if (area.last.startsWith(query)) return 3;
    if (area.full.includes(query)) return 4;
    if (words.every(w => area.terms.includes(w))) return 5;
    if (area.prefixes.some(prefix => prefix.length >= 2 && query.startsWith(prefix) &&
        query.length >= prefix.length + 2 && area.terms.includes(query.slice(prefix.length)))) return 5;
    return 6;
  }
  async function find() {
    const current = ++generation;
    const query = compact(input.value);
    const words = input.value.trim().split(/\s+/).map(compact);
    results.hidden = false;
    if (!query) {
      results.textContent = '찾으시는 시·군·구 또는 동 이름을 입력해 주세요.';
      input.focus();
      return;
    }
    results.textContent = '지역을 찾고 있습니다…';
    const rows = await loadAreas();
    if (current !== generation) return;
    if (!rows) {
      results.textContent = '검색 목록을 불러오지 못했습니다. 전체 지역에서 시·도를 선택해 주세요.';
      return;
    }
    const matches = rows.map(area => ({area, score:rank(area, query, words)}))
      .filter(item => item.score < 6).sort((a,b) => a.score-b.score || a.area.label.length-b.area.label.length);
    results.textContent = matches.length ? '' : '일치하는 지역이 없습니다. 시·군·구나 동 이름으로 다시 검색해 주세요.';
    for (const {area} of matches.slice(0,12)) {
      const a = document.createElement('a');
      a.href = '/regions/' + area.key.split('/').map(encodeURIComponent).join('/');
      a.textContent = area.label;
      results.append(a);
    }
    if (matches.length > 12) {
      const note = document.createElement('small');
      note.textContent = '검색 결과 중 12개를 표시합니다. 시·군·구와 동 이름을 함께 입력하면 더 정확하게 찾을 수 있어요.';
      results.append(note);
    }
  }
  input.addEventListener('focus', loadAreas);
  input.addEventListener('input', () => {
    generation++;
    clearTimeout(timer);
    results.hidden = true;
    if (input.value.trim()) timer = setTimeout(find, 160);
  });
  form.addEventListener('submit', e => { e.preventDefault(); clearTimeout(timer); find(); });
  const q = new URLSearchParams(location.search).get('q');
  if (q) { input.value = q.slice(0,50); find(); }
})();
