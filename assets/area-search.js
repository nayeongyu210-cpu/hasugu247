(() => {
  const form = document.querySelector('.area-form');
  const [province, city, town] = form.querySelectorAll('select');
  const message = document.querySelector('.area-message');
  const groups = new Map();
  const collator = new Intl.Collator('ko', {numeric:true});
  function populate(select, placeholder, options) {
    select.replaceChildren(new Option(placeholder, ''));
    const entries = [...options].sort(([a], [b]) => collator.compare(a,b));
    for (const [name, key] of entries) select.add(new Option(name, key));
    select.disabled = !entries.length;
  }
  function updateTowns() {
    const towns = groups.get(province.value)?.get(city.value)?.towns || [];
    populate(town, '읍·면·동·생활지역 선택', towns);
  }
  function updateCities() {
    const cities = groups.get(province.value) || new Map();
    populate(city, '시·군·구 선택', [...cities].map(([key, item]) => [item.name, key]));
    if (cities.size === 1) city.selectedIndex = 1;
    city.required = ['gwangju','jeonnam'].includes(province.value);
    updateTowns();
  }
  function build(rows) {
    for (const [key] of rows) {
      let [area, district, neighborhood] = key.split('/');
      if (!district || area === 'living-areas') continue;
      if (area === 'sejong' && !neighborhood && key !== 'sejong/세종시') neighborhood = district;
      if (area === 'jeonnam-gwangju') area = district.endsWith('구') ? 'gwangju' : 'jeonnam';
      const cityKey = area === 'sejong' ? 'sejong/세종시' : key.split('/').slice(0,2).join('/');
      if (!groups.has(area)) groups.set(area, new Map());
      const cities = groups.get(area);
      if (!cities.has(cityKey)) cities.set(cityKey,{name:cityKey.split('/')[1].replaceAll('-',' '), towns:new Map()});
      const towns = cities.get(cityKey).towns;
      if (neighborhood && (!towns.has(neighborhood) || !key.includes('(직할)'))) {
        towns.set(neighborhood.replaceAll('-',' '),key);
      }
    }
    updateCities();
  }
  province.addEventListener('change',updateCities);
  city.addEventListener('change',updateTowns);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const key = town.value || city.value || province.value;
    if (!key || key === 'gwangju' || key === 'jeonnam') return;
    location.assign('/regions/' + key.split('/').map(encodeURIComponent).join('/'));
  });
  province.disabled = true;
  const submit = form.querySelector('button');
  submit.disabled = true;
  fetch('/api/router?kind=areas&v=3').then(res => {
    if (!res.ok) throw Error('areas');
    return res.json();
  }).then(rows => {
    build(rows);
    province.disabled = false;
    submit.disabled = false;
  }).catch(() => {
    message.hidden = false;
    message.innerHTML = '지역 목록을 불러오지 못했습니다. <a href="/regions#province-list">시·도별 목록에서 선택해 주세요.</a>';
  });
})();
