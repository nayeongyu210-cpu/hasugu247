'use strict';

const cases = require('./workcases-data.json');
const site = require('./site-config.cjs');
const regions = new Map(require('./region-registry.cjs').regions.map(r => [r.key, r]));
const joint = 'jeonnam-gwangju';
const provinces = new Map([
  ['seoul', '서울'], ['gyeonggi', '경기'], ['incheon', '인천'], ['gangwon', '강원'],
  ['daejeon', '대전'], ['sejong', '세종'], ['chungbuk', '충북'], ['chungnam', '충남'],
  ['busan', '부산'], ['daegu', '대구'], ['ulsan', '울산'], ['gyeongbuk', '경북'],
  ['gyeongnam', '경남'], ['gwangju', '광주'], ['jeonbuk', '전북'], ['jeonnam', '전남']
]);
const compare = new Intl.Collator('ko-KR', {numeric:true}).compare;
const cityNames = new Map();
const label = id => id === joint ? '전남·광주' : provinces.get(id);

function areaId(key) {
  const [province, district] = key.split('/');
  if (province !== joint || !district) return province;
  return regions.get(province + '/' + district)?.shortProvince === '광주' ? 'gwangju' : 'jeonnam';
}

// A city route such as 경기/성남시 covers the registered 성남시-분당구,
// 성남시-수정구 and 성남시-중원구 keys. A district never covers its siblings.
function districtMatches(district, recorded) {
  return recorded === district || recorded.startsWith(district + '-');
}

function contains(region, record) {
  if (region.kind === 'province') {
    return region.key === record.sidoKey || region.key === areaId(record.cityKey);
  }
  if (region.kind === 'city') return districtMatches(region.key, record.cityKey);
  return region.key === record.regionKey || region.key === record.cityKey + '/' + record.dong;
}

const populated = new Set();
for (const region of regions.values()) {
  if (region.kind !== 'city' || region.name === '(직할)') continue;
  const id = areaId(region.key);
  if (!cityNames.has(id)) cityNames.set(id, new Map());
  cityNames.get(id).set(region.key.split('/')[1],region.name);
  if (cases.some(c => contains(region,c))) populated.add(region.key);
}

const areas = [...provinces.keys()].filter(id => cases.some(c => areaId(c.cityKey) === id));
const byArea = areas.flatMap(id => cases.filter(c => areaId(c.cityKey) === id)
  .sort((a,b) => compare(a.cityKey,b.cityKey) || compare(b.date,a.date) || compare(a.slug,b.slug)));

function url(sido = '', city = '', query = '', page = 1) {
  const params = new URLSearchParams();
  if (sido) params.set('sido', sido);
  if (city) params.set('city', city);
  if (query) params.set('q', query);
  if (page > 1) params.set('page', String(page));
  return '/workcases' + (params.size ? '?' + params : '');
}

function linkFor(key) {
  const id = areaId(key);
  let district = key.split('/')[1];
  if (id === 'sejong') district = undefined;
  const city = cityNames.get(id)?.get(district);
  if (!provinces.has(id) && id !== joint) return {href:url(), name:'지역별'};
  return {href:url(id, city ? district : ''), name:id === 'sejong' ? '세종시' : [label(id),city].filter(Boolean).join(' ')};
}

function searchText(text) {
  return String(text).normalize('NFC')
    .replaceAll('서울특별시','서울').replaceAll('경기도','경기').replaceAll('강원특별자치도','강원')
    .replaceAll('전북특별자치도','전북').replace(/(경상|충청|전라)(남|북)도/g, (_,area,part)=>area[0]+part)
    .replace(/[-\s·]/g,'');
}

function matches(location, query) {
  // Match both the recorded area and the current district, e.g. 화성시 만세구.
  const short = searchText(location);
  const long = location.startsWith('광주 ') ? '광주광역시' + short.slice(2) : short;
  return query.split(/\s+/).every(word => {
    const token = searchText(word).replace(/^(부산|인천|울산|대전|대구)광역시/, '$1');
    return token && (short.includes(token) || long.includes(token));
  });
}

function resolve(sido, page, city, q) {
  const query = String(q || '').normalize('NFC').trim().slice(0,60);
  const id = provinces.has(sido) || sido === joint ? sido : '';
  const candidate = String(city || '').trim().replace(/\s+/g,'-');
  const district = cityNames.get(id)?.has(candidate) ? candidate : '';
  const invalid = Boolean((sido && !id) || (candidate && !district));
  const key = ['gwangju','jeonnam'].includes(id) ? joint : id;
  const cities = [...(cityNames.get(id) || [])]
    .filter(([code]) => code === district || populated.has(key + '/' + code))
    .sort((a,b)=>compare(a[1], b[1]));
  const selected = id === 'sejong' ? '세종시' : [label(id),cityNames.get(id)?.get(district)].filter(Boolean).join(' ');
  const filtered = byArea.filter(c => {
    if (invalid) return false;
    if (id && (id === joint ? c.sidoKey : areaId(c.cityKey)) !== id) return false;
    if (district && !districtMatches(district, c.cityKey.split('/')[1])) return false;
    if (!query) return true;
    return matches(c.location,query) || matches([c.area, regions.get(c.cityKey).name, c.dong].join(' '),query);
  });
  const pageSize = 24;
  const last = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(last, Math.max(1, Math.trunc(Number(page)) || 1));
  const list = filtered.slice((current - 1) * pageSize, current * pageSize);
  const pageUrl = n => url(id, district, query, n);
  return {id, district, cities, selected, query, list, current, last, pageUrl, invalid,
    canonical:site.origin + (invalid ? url() : query ? url(id,district) : pageUrl(current))};
}

module.exports = {areas, label, areaId, linkFor, matches, resolve, url, contains, districtMatches};
