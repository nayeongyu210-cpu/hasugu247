const site = require('./site-config.cjs');
const regionData = require('./region-registry.cjs');
const areaAliases = require('./area-aliases.cjs').buildIndex(regionData.regions);
const content = require('./brand-content.cjs');
const livingAreas = require('./living-areas.cjs');
const livingGuides = new Map(Object.entries(livingAreas).map(([key,area])=>['living-areas/'+key,{key:'living-areas/'+key,name:area.name+' 생활지역',area}]));
const workcases = require('./workcases-data.json');
const archive = require('./case-archive.cjs');
const homeFaq = require('./home-faq.cjs');
const caseReport = require('./case-report.cjs');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const regions = new Map(regionData.regions.map(r => [r.key, r]));
const localGuide = require('./local-guide.cjs');
const getLocalGuide = localGuide.createGuide(regions,areaAliases);
const cityRows = regionData.regions.filter(r => r.kind === 'city');
const provRows = regionData.regions.filter(r => r.kind === 'province');
const workcaseBySlug = new Map(workcases.map(c => [c.slug, c]));
const BLOG_URL = 'https://blog.naver.com/mnf6560';
const REGION_BLOG_POSTS = {
  'seoul/강서구/화곡동': [
    { service:'sink', title: '서울 강서구 화곡동 싱크대 막힘 기름 슬러지 내시경 해결', url: 'https://blog.naver.com/mnf6560/224521252599',
      summary:'화곡동 빌라에서 설거지할 때마다 싱크대 아래로 물이 넘쳤습니다. 내시경으로 확인한 기름 찌꺼기를 플렉스 샤프트와 석션기로 제거하고, 주름관을 다시 연결한 뒤 싱크볼에 물을 가득 받아 누수와 배수 상태를 확인했습니다.' }
  ],
  'gyeonggi/성남시-분당구/정자동': [
    { service:'drain', title: '경기 성남 분당구 정자동 하수구 막힘 욕실 배수구 역류 해결', url: 'https://blog.naver.com/mnf6560/224523226428',
      summary:'정자동 아파트에서 욕실과 세탁실 배수구가 동시에 역류했습니다. 두 배관이 만나는 곳에 굳은 세제 찌꺼기와 비누때를 플렉스 샤프트와 석션기로 제거한 뒤, 샤워기와 세탁기에서 물을 동시에 흘려보내 배수를 확인했습니다.' }
  ],
  'incheon/연수구/송도동': [
    { service:'drain', title: '인천 연수구 송도동 하수구 막힘 욕실 배수구 역류 내시경 해결', url: 'https://blog.naver.com/mnf6560/224524335817',
      summary:'송도동 아파트에서 샤워 시 물이 발목까지 차오르고 욕실 바닥 배수구에서 물과 악취가 역류했습니다. 배관 내시경으로 합류 구간 슬러지를 확인한 뒤 플렉스 샤프트와 석션 작업으로 제거하고, 샤워기와 세면대 동시 통수 테스트로 배수를 확인했습니다.' }
  ],
  'gyeonggi/고양시-덕양구/화정동': [
    { service:'sink', title: '경기 고양시 덕양구 화정동 싱크대 막힘 하부장 역류 내시경 해결', url: 'https://blog.naver.com/mnf6560/224527764298',
      summary:'화정동 아파트에서 설거지할 때마다 싱크대 물이 고이고 하부장 바닥으로 역류했습니다. 배관 내시경으로 약 11ft 구간에 굳은 기름 슬러지를 확인한 뒤 플렉스 샤프트와 석션기로 제거하고, 싱크볼 대량 통수 테스트로 배수와 누수 없음을 확인했습니다.' }
  ],
  'seoul/강남구/역삼동': [
    { service:'toilet', title: '서울 강남구 역삼동 변기 막힘 탈거·배관 내시경 오수관 이물질 해결', url: 'https://blog.naver.com/mnf6560/224529817508',
      summary:'역삼동 상가 화장실에서 변기 물이 내려가지 않고 수위만 차올랐습니다. 1차 전동 관통으로 해결되지 않는 단단한 걸림을 확인한 뒤 사전 견적 동의 후 변기를 탈거해 바닥 오수관 이물질을 제거하고, 배관 내시경 2.8m 구간 확인과 백시멘트 재시공까지 완료했습니다.' }
  ],
  'incheon/남동구/구월동': [
    { service:'drain', title: '인천 남동구 구월동 화장실·세면대 하수구 막힘, 욕실 트렌치 내시경 정밀 해결', url: 'https://blog.naver.com/mnf6560/224530876173',
      summary:'구월동 아파트 욕실에서 샤워 시 바닥 물이 고이고 세면대 물을 내리면 바닥 배수구가 꿀렁거렸습니다. 배관 내시경으로 욕실·세면대 합류 구간의 머리카락·비누 슬러지를 확인한 뒤 플렉스 샤프트와 강력 석션으로 제거하고 동시 통수 테스트까지 완료했습니다.' }
  ],
  'seoul/노원구/상계동': [
    { service:'thaw', title: '서울 노원구 상계동 수도 동파해빙 화장실 세면대·변기 급수관 스팀 해빙 해결', url: 'https://blog.naver.com/mnf6560/224534513864',
      summary:'상계동 주택가 화장실에서 한파로 세면대 냉·온수와 변기 급수관이 동시에 동결되었습니다. 외부 점검구와 동결 지점을 확인한 뒤 전문 스팀 해빙 장비로 배관 손상 없이 안전하게 해빙하고, 정상 수압 복구와 연결부 누수 없음까지 점검했습니다.' }
  ]
};

const posts = Object.entries(REGION_BLOG_POSTS).flatMap(([key, items]) => {
  const region = regions.get(key);
  const location = [region.shortProvince,region.city,region.name].join(' ');
  return items.map(post => ({...post, key, location, regionKey:key, sidoKey:key.split('/')[0], cityKey:key.split('/').slice(0,2).join('/')}));
});

function renderPosts(items, showSummary = false) {
  if (!items.length) return '';
  return `<aside class="field-stories" aria-label="네이버 블로그 현장 기록">
    <strong>네이버 블로그 현장 기록</strong>
    ${items.map(p => {
      const summary = showSummary && p.summary ? `<span>${esc(p.summary)}</span>` : '';
      return `${summary}<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.title)} ↗</a>`;
    }).join('')}
  </aside>`;
}

function caseListSchema(items, name) {
  return {
    '@context':'https://schema.org', '@type':'ItemList', name,
    itemListElement:items.map((c,i)=>({
      '@type':'ListItem', position:i+1, url:site.origin + '/workcases/' + c.slug, name:c.title
    }))
  };
}

function caseLink(key) {
  const link = archive.linkFor(key);
  return `<a class="service-more-link" href="${esc(link.href)}">${esc(link.name)} 작업사례 보기 →</a>`;
}

function urlPath(r, service = '') {
  return '/regions/' + r.key.split('/').map(encodeURIComponent).join('/') + (service ? '/' + service : '');
}

function hash(s) {
  let h = 2166136261;
  for (const ch of String(s || '')) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const NEIGHBOR_SIDOS = {
  sejong: ['daejeon', 'chungnam', 'chungbuk'],
  seoul: ['gyeonggi', 'incheon'],
  gyeonggi: ['seoul', 'incheon'],
  incheon: ['gyeonggi', 'seoul'],
  busan: ['gyeongnam', 'ulsan'],
  ulsan: ['busan', 'gyeongnam', 'gyeongbuk'],
  daegu: ['gyeongbuk', 'gyeongnam'],
  gyeongbuk: ['daegu', 'ulsan', 'gyeongnam'],
  gyeongnam: ['busan', 'ulsan', 'daegu'],
  daejeon: ['chungnam', 'chungbuk'],
  chungnam: ['daejeon', 'chungbuk', 'gyeonggi'],
  chungbuk: ['daejeon', 'chungnam', 'gyeonggi'],
  'jeonnam-gwangju': ['jeonbuk'],
  jeonbuk: ['jeonnam-gwangju', 'chungnam'],
  gangwon: ['gyeonggi', 'chungbuk']
};

// A living area can sit under a city URL even when all its official towns
// belong to one district. Use that district for nearby photos, never as proof
// that an individual job took place in the selected neighborhood.
function photoDistrict(region) {
  if (region.kind !== 'town' && region.kind !== 'life') return;
  const parent = regions.get(region.key.split('/').slice(0,2).join('/'));
  if (parent?.kind !== 'city') return;
  if (region.kind === 'life' && region.officialKeys?.length) {
    const key = region.officialKeys[0].split('/').slice(0,2).join('/');
    if (key.startsWith(parent.key + '-') && region.officialKeys.every(k => k.startsWith(key + '/'))
        && regions.get(key)?.kind === 'city') return regions.get(key);
  }
  return parent;
}

function pickCases(regionKey = '', service = '', limit = 6, district) {
  const rank = arr => arr.slice().sort((a, b) => {
    const sa = (service && a.service === service ? 0 : 1) - (service && b.service === service ? 0 : 1);
    if (sa !== 0) return sa;
    return hash(regionKey + ':' + a.slug) - hash(regionKey + ':' + b.slug);
  });
  if (!regionKey) return rank(workcases).slice(0, limit);
  const parts = String(regionKey || '').split('/').filter(Boolean);
  const cityKey = parts.length >= 2 ? parts.slice(0, 2).join('/') : '';
  const sidoKey = parts[0] || '';
  const neighbors = NEIGHBOR_SIDOS[sidoKey] || [];
  const region = regions.get(regionKey);
  const exact = workcases.filter(c => region ? archive.contains(region,c) : c.regionKey === regionKey);
  const sameCity = workcases.filter(c => (district ? archive.contains(district,c) : cityKey && c.cityKey === cityKey) && !exact.includes(c));
  const sameSido = workcases.filter(c => sidoKey && c.sidoKey === sidoKey && !exact.includes(c) && !sameCity.includes(c));
  const nearbySido = workcases.filter(c => neighbors.includes(c.sidoKey) && !exact.includes(c) && !sameCity.includes(c) && !sameSido.includes(c));
  const localPool = [...rank(exact), ...rank(sameCity), ...rank(sameSido), ...rank(nearbySido)];
  return localPool.slice(0, limit);
}

function pickReviews(seed = '', limit = 6) {
  return content.reviews
    .map((r, i) => ({ r, score: hash(seed + ':rev:' + i) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(x => x.r);
}

function nearbyRegions(r) {
  return regionData.regions.filter(v =>
    v.key !== r.key && (
      r.kind === 'province'
        ? v.province === r.province && v.kind === 'city'
        : !r.city
          ? v.province === r.province
          : v.province === r.province && (v.city === r.city || v.city.startsWith(r.city + ' ')) && ['town','life'].includes(v.kind)
    )
  );
}

function parseRegionRoute(raw) {
  let decoded;
  try { decoded = decodeURIComponent(String(raw || '')); } catch { return null; }
  const parts = decoded.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  let service = '';
  if (parts.length && Object.hasOwn(content.services, parts[parts.length - 1])) {
    service = parts.pop();
  }
  const key = parts.join('/');
  if (livingGuides.has(key) && !service) return {guide:livingGuides.get(key)};
  const region = regions.get(key);
  if (region) return { region, service, redirect: false };
  const aliasTarget = regions.get(areaAliases.routes.get(key));
  if (aliasTarget) return { region: aliasTarget, service, redirect: true };
  return null;
}

const hasPhone = /^0[0-9]{8,11}$/.test(site.phoneTel) && site.phoneTel !== '05000000000';
const chat = /^https:\/\/(open|pf)\.kakao\.com\//.test(site.kakaoUrl);
function inlineSms(label) {
  return `<a class="inline-sms" data-open-sms href="sms:${esc(site.phoneTel)}" aria-haspopup="dialog" aria-controls="sms-consult">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>
    ${label}<span aria-hidden="true">→</span>
  </a>`;
}
function actions() {
  return `<div class="hero-actions">
    ${hasPhone ? `<a class="btn-primary" href="tel:${esc(site.phoneTel)}">전화 상담 ${esc(site.phone)}</a>` : '<a class="btn-primary" href="/pricing">작업 비용 확인 <span>→</span></a>'}
    ${chat ? `<a class="btn-secondary" href="${esc(site.kakaoUrl)}" target="_blank" rel="noopener noreferrer">카카오톡 상담</a>` : '<a class="btn-secondary" href="/regions">우리 동네 출동지역</a>'}
  </div>`;
}

function serviceIcon(key) {
  const shapes = {
    basin: 'M4 16h32q-2 12-16 12T4 16ZM17 28l-1 8h8l-1-8M18 16V6h7v4M10 13h3m14 0h3',
    drain: 'M5 9h30v22H5z M11 15v10m6-10v10m6-10v10m6-10v10',
    sink: 'M3 18h34M6 18v4q0 7 7 7h14q7 0 7-7v-4M12 18V9a5 5 0 0 1 10 0v2M17 29v6h6v-6',
    toilet: 'M6 5h9v14H6zM6 19h28q0 9-10 11v5H10l2-8q-6-3-6-8ZM19 15h13',
    jetting: 'M4 25l13-8 4 7-13 8zM19 20l6-4M27 10l3-5m1 9 6-3m-6 8 6 1',
    leak: 'M17 4Q6 17 6 23a11 11 0 0 0 13 11M21 10l3 4M32 24a7 7 0 1 1-14 0 7 7 0 1 1 14 0M30 29l7 7',
    thaw: 'M20 3v34M6 12l28 16M6 28l28-16M15 6l5 5 5-5M15 34l5-5 5 5M6 18l6-3-1-6M29 31l-1-6 6-3M6 22l6 3-1 6M29 9l-1 6 6 3'
  };
  return `<svg aria-hidden="true" width="42" height="42" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[key]}"/></svg>`;
}

function smsDialog(area, service) {
  const choices = (name, title, values, selected) => `<fieldset><legend>${title}</legend><div class="sms-choices">${values.map(([key,label]) =>
    `<label><input type="radio" name="${name}" value="${esc(label)}"${selected===key?' checked':''}><span>${esc(label)}</span></label>`).join('')}</div></fieldset>`;
  const list = values => values.map(v=>[v,v]);
  const problems = Object.entries({drain:'하수구 막힘',toilet:'변기 막힘',sink:'싱크대 막힘',basin:'세면대 막힘',jetting:'고압세척',leak:'누수',thaw:'동파해빙',odor:'악취',other:'기타',unknown:'상담 후 결정'});
  return `<dialog id="sms-consult" aria-labelledby="sms-title">
    <header><h2 id="sms-title">문자 상담</h2><button type="button" class="sms-close" aria-label="닫기" autofocus>×</button></header>
    <form method="dialog">
      <label class="sms-label" for="sms-area">방문 지역</label>
      <input id="sms-area" type="text" name="area" maxlength="80" value="${esc(area)}" placeholder="시·구·동 또는 읍·면 입력">
      ${choices('problem','어디가 불편하세요?',problems,service || 'unknown')}
      ${choices('symptom','현재 상태',list(['안 내려감','천천히 빠짐','역류','물 샘','물 안 나옴','냄새','기타','잘 모름']),'')}
      ${choices('building','건물 종류',list(['아파트','빌라','주택','상가','사무실','기타','모름']),'')}
      ${choices('floor','층수',list(['지하','1층','2층','3층','4층 이상','옥탑','모름']),'')}
      ${choices('when','방문 희망 시간',list(['상담 후 결정','최대한 빨리','오늘','내일','오전','오후','저녁']),'상담 후 결정')}
      <label for="sms-memo" class="sms-label">추가 사항 (선택)</label>
      <input id="sms-memo" type="text" name="memo" maxlength="240" placeholder="처음 불편했던 시점, 원하는 날짜 등">
      <label for="sms-preview" class="sms-label">보낼 문자 미리보기</label>
      <textarea id="sms-preview" rows="6" readonly></textarea>
    </form>
    <div class="sms-bottom">
      <div><button type="button" class="sms-copy">문구 복사</button><a class="sms-send" href="sms:${esc(site.phoneTel)}">문자 보내기</a></div>
      <small role="status"></small>
      <small>${esc(site.phone)} · 문자 앱에서 전송을 눌러 주세요.</small>
    </div>
  </dialog><script defer src="/assets/sms.js?v=1"></script>`;
}

function layout({ smsArea = '', smsService = '', title, description, canonical, ogImage = `${site.origin}/images/brand/logo-full.jpg`, schemas = [], bodyHtml, activityArea = '', caseHref = '/workcases', noindex = false }) {
  const ldHtml = schemas.map(obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<link rel="icon" type="image/png" sizes="192x192" href="/images/brand/favicon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="/images/brand/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.brand)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta name="robots" content="${noindex ? 'noindex,follow' : 'index,follow'}">
<meta name="google-site-verification" content="Vatvm_lQ3WuN2GnpHZRYzpri8_Ot2S274lS_9bFmNCk" />
<meta name="msvalidate.01" content="D39946263AA3A537480938E03C195547" />
<meta name="naver-site-verification" content="86013b427d2b08ae167ba0dad1d5df008e7c2a78" />
<link rel="stylesheet" href="/assets/style.css?v=guide1">
${canonical.startsWith(site.origin + '/regions') ? '<link rel="stylesheet" href="/assets/regions.css?v=1">' : ''}
<link rel="stylesheet" href="/assets/sms.css?v=4">
${ldHtml}
</head>
<body>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand-logo" href="/"><img class="brand-mark" src="/images/brand/logo-mark.png" alt="" width="36" height="36"><span>하수구<b>해결대</b></span></a>
    <nav id="nav" class="nav-links" aria-label="주 메뉴">
      <a href="/#services">서비스 안내</a>
      <a href="/pricing">비용 안내</a>
      <a href="${esc(caseHref)}">지역별 작업사례</a>
      <a href="/regions">전국 출동지역</a>
      <a href="/#reviews">고객 후기</a>
      <a href="/about">회사 소개</a>
    </nav>
    ${hasPhone ? `<a class="header-cta" href="tel:${esc(site.phoneTel)}"><small>24시 전화 상담</small>${esc(site.phone)}</a>` : '<a class="header-cta" href="/regions">출동지역 찾기</a>'}
    <button class="menu" aria-label="메뉴" aria-controls="nav" aria-expanded="false" type="button"><svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M2 5h20M2 12h20M2 19h20"/></svg></button>
  </div>
</header>
<main>${bodyHtml}</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <div class="footer-brand">${esc(site.brand)} (${esc(site.domain)})</div>
      <div>${esc(site.hours)}${hasPhone ? ' · 대표 상담 ' + esc(site.phone) : ''}</div>
      <div style="margin-top:4px">${esc(site.promise)}</div>
    </div>
    <div class="footer-links">
      <a href="/">홈</a>
      <a href="/regions">전국 출동지역</a>
      <a href="${esc(caseHref)}">지역별 작업사례</a>
      <a href="/#faq">자주 묻는 질문</a>
      <a href="/pricing">투명 가격표</a>
      <a href="/about">회사 소개</a>
      <a href="https://blog.naver.com/mnf6560" target="_blank" rel="noopener noreferrer">네이버 블로그</a>
      <a href="/sitemap.xml">사이트맵</a>
    </div>
  </div>
</footer>
<aside class="consult-dock" aria-label="전화, 문자 및 카카오톡 상담">
  <span class="consult-dock-label">365일 24시 상담 가능</span>
  ${activityArea ? `<p class="consult-dock-area">주력 활동지역<strong>${esc(activityArea)}</strong></p>` : ''}
  <div class="consult-dock-links">
    <a class="consult-phone" href="tel:${esc(site.phoneTel)}">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7 3 3 5-2 2c1.3 2.7 3.3 4.7 6 6l2-2 5 3-1 4C10 22 2 14 3 4Z"/></svg>
      <span><strong>24시 전화상담</strong><small>${esc(site.phone)}</small></span>
    </a>
    <a class="consult-sms" data-open-sms href="sms:${esc(site.phoneTel)}" aria-haspopup="dialog">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>
      <span><strong>문자 상담</strong><small>선택해서 작성</small></span>
    </a>
    ${chat ? `<a class="consult-kakao" href="${esc(site.kakaoUrl)}" target="_blank" rel="noopener noreferrer">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3C5.9 3 1 6.6 1 11c0 2.8 2 5.3 5 6.7l-.9 3.5c-.1.4.3.7.6.4l4.2-2.7c.7.1 1.4.1 2.1.1 6.1 0 11-3.6 11-8S18.1 3 12 3Z"/></svg>
      <span><strong>카카오톡 상담</strong><small>1:1 문의하기 ↗</small></span>
    </a>` : ''}
  </div>
</aside>
${smsDialog(smsArea,smsService)}
<script>
document.querySelectorAll('.price-notice-details').forEach(details => {
  const mobile = matchMedia('(max-width:780px)');
  const resize = () => { details.open = !mobile.matches; };
  resize();
  mobile.addEventListener('change', resize);
});
const toggle = document.querySelector('.menu');
const nav = document.getElementById('nav');
function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
document.addEventListener('click', e => showMenu(toggle.contains(e.target) && !nav.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { showMenu(false); toggle.focus(); }
});
const picker = document.querySelector('.symptoms');
if (picker) {
  const buttons = picker.querySelectorAll('button');
  function selectService(selected) {
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(button === selected));
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== selected;
    });
  }
  buttons.forEach(button => button.addEventListener('click', () => selectService(button)));
  selectService(buttons[0]);
  picker.hidden = false;
}
if ('IntersectionObserver' in window) {
  const reveals = document.querySelectorAll('.section .card:not(.review-card), .section .insight-box, .section .price-poster, .section .price-row, .section .price-reasons section, .section .faq-list details');
  reveals.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = Math.min((i % 6) * 50, 220) + 'ms';
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
  reveals.forEach(el => io.observe(el));
}
</script>
<script defer src="/assets/case-slider.js?v=regional1"></script>
</body>
</html>`;
}

function renderCaseCard(c, scope = '') {
  const district = regions.get(c.cityKey)?.name;
  const areaNote = district && district !== c.gu
    ? `<small class="district-note">지역 분류 · ${esc(c.area)} ${esc(district)}</small>` : '';
  return `<a class="card case-card${scope === 'local' ? ' local-case' : ''}" href="/workcases/${esc(c.slug)}">
  <div class="case-frame">${scope ? `<span class="case-scope">${esc(c.dong)} 현장</span>` : ''}<img class="case-thumb" width="800" height="800" decoding="async" src="${esc(c.image)}" alt="${esc(c.location)} ${esc(c.symptom)} 현장 사진" loading="lazy"></div>
  <div class="case-body">
    <div class="case-meta"><span><b>작업지역</b> ${esc(c.location)}</span><time datetime="${esc(c.date)}">${esc(c.date)}</time></div>
    ${areaNote}<h3>${esc(c.title.replace(c.location + ' ', ''))}</h3>
    <p>${esc(c.summary)}</p>
  </div>
</a>`;
}

function menuPrice(value) {
  return esc(value)
    .replace(/(\d+)만원부터/g, (_, amount) => (Number(amount)*10000).toLocaleString('ko-KR')+'~')
    .replace(/원\s*~/g, '~')
    .replace(' (공임 별도)', '<span class="price-labor-note">(공임 별도)</span>');
}

function renderPricingGrid() {
  return `<div class="pricing-layout">
  <figure class="price-poster">
    <img src="/images/brand/price-dual.webp" alt="${esc(site.brand)} 기본 서비스 가격 안내 (변기·세면대 5만원~, 하수구 50,000원~ / 70,000원~, 싱크대 7만원~, 내시경 10만원~)" loading="lazy">
  </figure>
  <div class="price-grid" role="group" aria-label="서비스 요금 (단위 원)">${content.pricingItems.map(([n, p, d], i) => `<div class="price-row${p.includes(' / ')?' dual-rate':''}${i === 0 ? ' price-row-sparkle' : ''}">
    <div><div class="p-name">${i === 0 ? '<span class="sparkle-icon" aria-hidden="true">✨</span> ' : ''}${esc(n)}</div><div class="p-desc">${esc(d)}</div></div>
    <div class="p-val">${i === 0 ? '<span class="free-label">무료</span><span class="free-amount">0원</span>' : menuPrice(p)}</div>
  </div>`).join('')}</div>
</div>
<div class="sms-in-page">
  <div><strong>예상 비용이 궁금하세요?</strong><p>증상을 선택하면 상담 문자가 완성돼요.</p></div>
  ${inlineSms("문자로 견적 문의하기")}
</div>
<aside class="price-notice" aria-labelledby="price-notice-title">
  <div class="price-notice-heading">
    <span class="price-notice-kicker">여기서 잠깐!</span>
    <h3 id="price-notice-title">정확한 금액을 미리 책정하기 어려운 이유</h3>
    <p>물은 똑같이 안 내려가도, 배관 안에서 막힌 원인과 위치는 다를 수 있습니다. 무엇이 어디에 막혔는지에 따라 필요한 작업과 비용이 달라집니다.</p>
  </div>
  <p class="price-notice-mobile-lead">같은 막힘도 <strong>원인·위치·필요 장비</strong>에 따라 비용이 달라집니다.</p>
  <ul class="price-notice-summary">
    <li><strong>막힌 원인</strong><span>휴지 뭉침과 장난감 회수는 작업이 달라요</span></li>
    <li><strong>막힌 위치</strong><span>입구 막힘과 배관 깊은 기름때는 장비가 달라요</span></li>
    <li><strong>기본 금액</strong><span>변기·세면대 단순 막힘 기준 5만원부터예요</span></li>
  </ul>
  <details class="price-notice-details" open>
    <summary><span class="notice-more">자세한 이유와 작업 예시 보기</span><span class="notice-less">상세 설명 접기</span><span class="notice-chevron" aria-hidden="true">⌄</span></summary>
  <div class="price-reasons">
    <section>
      <span class="price-reason-number" aria-hidden="true">01</span>
      <h4>휴지 막힘과 단단한 이물질은<br>제거하는 방법이 다릅니다</h4>
      <p>같은 변기 막힘이라도 휴지가 뭉친 경우는 비교적 간단히 해결될 수 있습니다. 물티슈나 장난감 같은 이물질이 걸렸다면 석션 장비로 꺼내거나, 위치에 따라 변기를 분리하는 작업이 필요할 수 있습니다.</p>
    </section>
    <section>
      <span class="price-reason-number" aria-hidden="true">02</span>
      <h4>입구만 막혔는지, 배관 깊숙이<br>쌓였는지도 확인해야 합니다</h4>
      <p>트랩 가까이에 낀 이물질을 제거하는 작업과, 배관 안쪽에 길게 굳은 기름때를 제거하는 작업은 범위가 다릅니다. 깊이와 상태에 따라 샤프트나 고압세척 등 필요한 장비와 작업 시간이 달라집니다.</p>
    </section>
    <section>
      <span class="price-reason-number" aria-hidden="true">03</span>
      <h4>‘기본 5만원부터’는<br>변기·세면대 단순 막힘 기준입니다</h4>
      <p>기본 장비로 해결되는 단순 막힘에 적용되는 시작 금액입니다. 이물질 회수, 변기 탈거, 고압세척 등 추가 공정이 필요한 경우에는 현장 상태와 작업 범위에 맞춰 별도로 견적을 안내합니다.</p>
    </section>
  </div>
  </details>
  <div class="price-notice-process">
    <strong>현장 확인 → 필요한 작업 설명 → 금액 안내 및 동의 → 작업 진행</strong>
    <p>전화로는 증상을 바탕으로 예상 비용을 안내하고, 현장에서 원인과 작업 범위를 확인한 뒤 정확한 금액을 말씀드립니다. 추가 작업이 필요한 경우에도 이유와 비용을 먼저 설명하고 동의를 받은 후 진행합니다.</p>
  </div>
</aside>`;
}

function renderReviewsGrid(revs) {
  const renderItems = (isClone) => revs.map(([t, a, b]) => `<article class="card review-card"${isClone ? ' aria-hidden="true"' : ''}>
  <div class="review-top"><small>${esc(t)}</small><span class="review-stars" aria-label="별점 5점">★★★★★</span></div>
  <p>${esc(b)}</p>
  <span class="author">${esc(a)} 고객님 · 실제 이용 후기</span>
</article>`).join('');
  return `<div class="review-marquee" aria-label="실제 고객 후기 슬라이드">
  <div class="review-track">
    ${renderItems(false)}
    ${renderItems(true)}
  </div>
</div>`;
}

function renderFaqList(faqPairs) {
  return `<div class="faq-list">${faqPairs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
}

function faqJsonLd(faqPairs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqPairs.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a }
    }))
  };
}

function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, url], i) => ({
      '@type': 'ListItem', position: i + 1, name, item: url
    }))
  };
}

function renderHome() {
  const title = `${site.brand} | 하수구막힘·싱크대막힘·변기막힘·세면대막힘 365일 24시 즉시 출동`;
  const description = `작업 시 출장·점검비 무료, 못 뚫으면 비용 0원. 변기·세면대 단순 막힘 기본 5만원부터. 전국 365일 24시 하수구막힘·싱크대막힘·변기막힘·세면대막힘·고압세척·누수탐지·동파해빙 전문 ${site.brand}.`;
  const canonical = site.origin + '/';
  const cases = pickCases('', '', 6);
  const revs = pickReviews('home', 10);
  const faqs = homeFaq.flatMap(group => group.items);

  const bodyHtml = `
<section class="hero home">
  <div class="wrap intro">
    ${dispatchHours}
    <h1><span>막힘부터 누수까지</span>하수구<em>해결대</em></h1>
    ${teamStage}
    ${basicRates}
    ${actions()}
  </div>
</section>

${areaFinder(false)}
<section id="services" class="section">
  <div class="wrap">
    <div class="section-head">
      <h2>어디가 불편하신가요?</h2>
      <a href="/pricing">전체 비용표 보기 ↗</a>
    </div>
    <div class="symptoms" role="group" aria-label="서비스 선택" hidden>
      ${Object.values(content.services).map((s, i) => `<button type="button" aria-controls="info-${s.key}" aria-pressed="${i === 0}">${serviceIcon(s.key)}${({ toilet: '변기', basin: '세면대', drain: '하수구', sink: '싱크대', jetting: '고압세척', leak: '누수탐지', thaw: '동파해빙' })[s.key]}</button>`).join('')}
    </div>
    <div aria-live="polite">
      ${Object.values(content.services).map(s => `<article class="service-info" id="info-${s.key}">
        <h3>${esc(s.short)}</h3>
        <p>${esc(s.summary)}</p>
        <div class="service-info-foot">
          <strong>${esc(s.priceNote)}</strong>
          <a class="service-more-link" href="/services/${esc(s.key)}">${esc(s.name)} 작업 방식·장비·사례 보기 →</a>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="section section-alt">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">RECENT CASES</span>
      <h2>지역별 작업사례</h2>
      <p>현장 사진과 함께 막힘 원인과 작업 과정을 확인하세요.</p>
    </div>
    <div class="grid-3 case-rail">${cases.map(c => renderCaseCard(c)).join('')}</div>
    <div class="area-more"><a class="service-more-link" href="/workcases">지역별 작업사례 보기 →</a></div>
  </div>
</section>

<section id="pricing" class="section">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">TRANSPARENT PRICING</span>
      <h2>작업별 비용 안내</h2>
      <p>추가 작업이 필요하면 비용을 먼저 안내하고 동의를 받은 뒤 진행합니다.</p>
    </div>
    ${renderPricingGrid()}
  </div>
</section>

<section id="reviews" class="section">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">REVIEWS</span>
      <h2>${esc(site.brand)} 실제 고객 후기</h2>
      <p>전국 현장에서 하수구해결대를 직접 이용하신 고객님들의 솔직한 후기입니다.</p>
    </div>
    ${renderReviewsGrid(revs)}
  </div>
</section>

<section id="faq" class="section section-alt">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">FAQ</span>
      <h2>자주 묻는 질문</h2>
    </div>
    <nav class="faq-jump link-pills" aria-label="질문 주제 선택">
      ${homeFaq.map(g => `<a class="link-pill" href="#faq-${esc(g.id)}">${esc(g.name)}</a>`).join('')}
    </nav>
    <div class="faq-library">${homeFaq.map(g => `<section id="faq-${esc(g.id)}">
      <h3>${esc(g.name)} <a href="#faq" aria-label="질문 주제 선택으로 돌아가기">주제 선택 ↑</a></h3>
      ${renderFaqList(g.items)}
    </section>`).join('')}</div>
  </div>
</section>`;

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': ['Organization','Plumber'], '@id':site.origin + '/#organization',
      name: site.brand,
      url: site.origin,
      logo: `${site.origin}/images/brand/logo-full.jpg`,
      image: `${site.origin}/images/brand/logo-full.jpg`,
      telephone: hasPhone ? site.phone : undefined,
      priceRange: '50,000원~',
      openingHours: 'Mo-Su 00:00-23:59',
      areaServed: { '@type': 'Country', name: '대한민국' },
      sameAs: [BLOG_URL, ...(chat ? [site.kakaoUrl] : [])]
    },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: site.brand, url: site.origin, publisher:{'@id':site.origin+'/#organization'} },
    caseListSchema(cases, '지역별 작업사례'),
    faqJsonLd(faqs)
  ];

  return layout({ title, description, canonical, schemas, bodyHtml });
}

// Each rail has its own controls. A local slideshow cannot advance into
// another district, even when fewer than six local records are available.
function renderRegionalPhotos(region, location, local, other, stories, city, serviceKey) {
  const isTown = region.kind === 'town' || region.kind === 'life';
  const localRail = (rows, name) => !rows.length ? '' : `
    <div class="local-records" data-case-scope="local">
      <h2>${esc(name)}${serviceKey && !rows.some(row=>row.service===serviceKey)?' 다른 서비스':''} 작업사진</h2>
      <div class="grid-3 case-rail">${rows.map(c => renderCaseCard(c,'local')).join('')}</div>
    </div>`;
  const records = region.key === 'jeonnam-gwangju'
    ? ['gwangju','jeonnam'].map(id => localRail(local.filter(c=>archive.areaId(c.cityKey) === id),archive.label(id))).join('')
    : localRail(local, location);
  const district = city ? other.filter(c=>archive.contains(city,c)) : [];
  const extra = other.filter(c=>!district.includes(c));
  const areaKey = city?.key || region.key;
  const districtName = archive.linkFor(areaKey).name;
  const more = local.length || district.length || stories.length ? caseLink(areaKey) : '';
  const contact = isTown
    ? '출장 상담 시 전화나 카카오톡으로 건물 유형과 불편한 곳을 알려주세요. 여러 배수구에서 동시에 물이 역류한다면 함께 말씀해 주세요.'
    : '출장 문의는 전화나 카카오톡으로 동네와 증상을 알려주세요.';
  return `<div class="wrap">
    <div class="chosen-area"><span>${isTown && !local.length && !stories.length ? '출동지역' : '작업지역'}</span><strong>${esc(location)}</strong><a href="/regions">지역 변경 →</a></div>
    ${records}
    ${renderPosts(stories, isTown)}
    ${district.length ? `<div class="district-photos" data-case-scope="district">
      <h2>${esc(districtName)}${region.kind === 'town' ? ' 다른 동네' : ''} 작업사진</h2>
      <div class="grid-3 case-rail">${district.map(c=>renderCaseCard(c,'other')).join('')}</div>
    </div>` : ''}
    ${more ? `<div class="area-more">${more}</div>` : `<p class="area-contact">${esc(location)} ${contact}</p>`}
    ${extra.length ? `<div data-nosnippet><details class="company-photos" data-case-scope="company">
      <summary>하수구해결대 다른 지역 작업사진</summary>
      <div class="grid-3 case-rail">${extra.map(c=>renderCaseCard(c,'other')).join('')}</div>
    </details></div>` : ''}
  </div>`;
}

function renderLocalGuide(guide, region, fullLoc) {
  const {address, heading, body, link} = guide;
  const official = address.kind === 'dong' || address.kind === 'village';
  const items = address.names.map((name,i)=>{
    const target = address.targets?.[i];
    return target
      ? `<a href="${urlPath(target)}">${esc(name)}</a>`
      : `<span>${esc(name)}</span>`;
  }).join('');
  const options = items ? `<div class="address-options">${items}</div>` : '';
  const label = address.kind==='village' ? region.name+' 리 목록' : '관련 지역 모두 보기';
  const source = official
    ? `<small>주소 자료 출처 · <a href="${localGuide.source}" rel="noopener" target="_blank">행정안전부</a> · ${esc(localGuide.date)} 기준</small>` : '';
  return `<section class="local-guide" aria-label="${esc(fullLoc)} 현장 상담 안내">
    <div class="wrap guide-layout">
      ${heading ? `<div class="guide-note">
        <h2>${esc(heading)}</h2>
        <p>${esc(body)}</p>
        ${link ? `<a class="guide-story" href="${esc(link.href)}">${esc(link.text)} →</a>` : ''}
      </div>` : ''}
      <div class="address-guide" data-address-kind="${address.kind}">
        <h2>${esc(address.title)}</h2>
        <p>${esc(address.summary)}${address.hint ? ' '+esc(address.hint) : ''}</p>
        ${address.names.length > 5
          ? `<details><summary>${esc(label)}</summary>${options}</details>` : options}
        ${source}
      </div>
      <div class="consult-guide"${heading ? ' style="grid-column:1/-1"' : ''}>
        <h2>${esc(fullLoc)} 문자 상담</h2>
        <p>지역은 미리 입력했어요. 증상과 방문 시간을 선택해 주세요. 일정이 정해지지 않았다면 ‘상담 후 결정’을 선택하세요.</p>
        <a class="sms-start" data-open-sms href="sms:${esc(site.phoneTel)}">상담 문자 작성하기 →</a>
      </div>
    </div>
  </section>`;
}

function renderRegion(region, serviceKey = '') {
  const svc = content.services[serviceKey] || null;
  const displayName = region.kind === 'life' ? region.name : areaAliases.display(region);
  const provinceName = archive.label(archive.areaId(region.key)) || region.shortProvince;
  const fullLoc = [provinceName === '세종' ? '세종시' : provinceName, region.kind === 'city' ? displayName : region.city, region.kind === 'town' || region.kind === 'life' ? displayName : '']
    .filter((v, i, a) => v && v !== '(직할)' && a.indexOf(v) === i).join(' ') || region.name;
  const canonical = site.origin + urlPath(region, serviceKey);

  const keyParts = region.key.split('/');
  const crumbs = [['홈', site.origin + '/'], ['전국 출동지역', site.origin + '/regions']];
  const provReg = regions.get(keyParts[0]);
  if (provReg) crumbs.push([provReg.name, site.origin + urlPath(provReg)]);
  const cityReg = keyParts.length >= 2 ? regions.get(keyParts.slice(0, 2).join('/')) : null;
  if (cityReg && cityReg.key !== provReg?.key) crumbs.push([cityReg.name==='(직할)'?'지번별 안내':cityReg.name, site.origin + urlPath(cityReg)]);
  if (keyParts.length >= 3) crumbs.push([displayName, site.origin + urlPath(region)]);
  if (svc) crumbs.push([svc.short, canonical]);

  const district = photoDistrict(region);
  const cases = pickCases(region.key, serviceKey, 6, district);
  const local = cases.filter(c => archive.contains(region,c));
  if (region.key === 'jeonnam-gwangju') {
    local.sort((a,b) => archive.areaId(a.cityKey).localeCompare(archive.areaId(b.cityKey)));
  }
  const other = cases.filter(c => !local.includes(c));
  const stories = posts.filter(p => archive.contains(region,p) && (!serviceKey || p.service === serviceKey));
  const revs = pickReviews(region.key + ':' + serviceKey, 8);
  const allNear = nearbyRegions(region);
  const guide = getLocalGuide(region,serviceKey,allNear,local,stories);
  const topic = region.city==='(직할)' ? '지번별 출장 안내' : region.key==='sejong' ? '생활권별 출장 안내' : '';
  const title = svc
    ? `${fullLoc} ${svc.name} ${topic || '비용·현장 상담'} | 24시 ${site.brand}`
    : `${fullLoc} ${topic ? '하수구·싱크대·변기 '+topic : '하수구막힘·싱크대막힘·변기막힘'} | 24시 ${site.brand}`;
  const description = [
    fullLoc + ' ' + (svc ? svc.name : '하수구·싱크대·변기 막힘') + ' ' + (topic || '24시간 출장 상담') + '.',
    guide.snippet.trim(), svc ? svc.priceNote + '.' : '작업 시 출장·점검비 무료, 못 뚫으면 비용 0원.'
  ].join(' ');
  const near = (region.kind === 'province' || region.kind === 'city') ? allNear : allNear.slice(0, 24);
  const nearLabel = region.kind === 'province'
    ? `${region.name} 전체 시·군·구 출동 페이지 (${near.length}곳)`
    : region.kind === 'city'
      ? `${region.name==='(직할)'?'세종시':region.name} 전체 동·읍·면·생활지역 출동 페이지 (${near.length}곳)`
      : `다른 출동지역 보기 (${near.length}곳)`;
  const svcHubTarget = region.kind === 'city' ? region : (district || (cityReg?.kind==='city' ? cityReg : null));

  const faqs = [
    [`${fullLoc} ${svc ? svc.short : '하수구·싱크대·변기·세면대 막힘'} 지금 바로 출동 가능한가요?`, `${site.brand}는 ${fullLoc} 전 구역 365일 24시간 연중무휴 출동합니다. 야간·주말·공휴일에도 주소와 증상을 알려주시면 가까운 기사님이 신속히 방문합니다.`],
    ...(guide.question ? [guide.question] : []),
    ...(svc ? svc.faq : []),
    ...content.baseFaqs.slice(1)
  ];

  const bodyHtml = `
${regionHero(fullLoc, svc, `<nav class="breadcrumb" aria-label="현재 위치">
      ${crumbs.map(([n, u], i) => i < crumbs.length - 1 ? `<a href="${esc(u.replace(site.origin, '') || '/')}">${esc(n)}</a> <span>›</span>` : `<span>${esc(n)}</span>`).join(' ')}
    </nav>`)}

${renderLocalGuide(guide,region,fullLoc)}

<section class="section area-cases">
  ${renderRegionalPhotos(region, fullLoc, local, other, stories, district, serviceKey)}
</section>
<nav class="wrap local-links" aria-label="증상과 지역별 상세 안내">
  ${svcHubTarget ? `<h2>${esc(svcHubTarget.name==='(직할)'?'세종시':svcHubTarget.name)} 증상별 작업 안내</h2>
    <div class="link-pills">${Object.values(content.services).map(s => `<a class="link-pill" href="${urlPath(svcHubTarget,s.key)}">${esc(s.short)}</a>`).join('')}</div>` : ''}
  ${near.length ? `<details><summary>${esc(nearLabel)}</summary>
    <div class="link-pills">${near.map(v => `<a class="link-pill" href="${urlPath(v)}">${esc(v.name==='(직할)'?'세종시 읍·면·동':v.name)}</a>`).join('')}</div>
  </details>` : ''}
</nav>
<section id="pricing" class="section">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">PRICING</span>
      <h2>하수구·싱크대·변기·세면대 막힘 비용 안내</h2>
      <p>변기·세면대 단순 막힘은 기본 5만원부터, 싱크대는 7만원부터입니다. 하수구 단순 막힘은 50,000원~ / 70,000원~ 두 가지 시작가가 있습니다. 막힘 원인과 작업 방법을 확인한 뒤 적용 요금과 추가 비용을 먼저 안내합니다.</p>
    </div>
    ${renderPricingGrid()}
  </div>
</section>

<section class="section section-alt">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">REVIEWS</span>
      <h2>${esc(site.brand)} 실제 고객 후기</h2>
      <p>전국 현장에서 하수구해결대를 이용하신 고객님들의 실제 후기입니다.</p>
    </div>
    ${renderReviewsGrid(revs)}
  </div>
</section>

<section id="faq" class="section">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">FAQ</span>
      <h2>${esc(fullLoc)} 하수구·싱크대·변기·세면대 막힘 자주 묻는 질문</h2>
    </div>
    ${renderFaqList(faqs)}
  </div>
</section>`;

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `${fullLoc} ${svc ? svc.short : '하수구·배관 막힘 해결'}`,
      description,
      areaServed: { '@type': 'Place', name: fullLoc },
      ...(region.kind === 'town' && stories.length ? {subjectOf:stories.map(p => ({
        '@type':'BlogPosting', url:p.url, headline:p.title, description:p.summary,
        contentLocation:{'@type':'Place',name:p.location}
      }))} : {}),
      provider: { '@type': 'Plumber', '@id':site.origin+'/#organization', name: site.brand, url: site.origin, telephone: hasPhone ? site.phone : undefined }
    },
    ...(local.length ? [caseListSchema(local, fullLoc + ' 작업사진')] : []),
    breadcrumbJsonLd(crumbs),
    faqJsonLd(faqs)
  ];

  return layout({ title, description, canonical, schemas, bodyHtml, smsArea:fullLoc, smsService:serviceKey, caseHref:archive.linkFor(district?.key || region.key).href });
}

function areaIndex() {
  const extras = new Map();
  for (const row of areaAliases.records) {
    for (const key of [row.targetKey, ...row.officialKeys]) {
      if (!extras.has(key)) extras.set(key, new Set());
      row.names.forEach(name => extras.get(key).add(name));
    }
  }
  return regionData.regions.map(r => [
    r.key, [...new Set([r.shortProvince, r.city, r.name].filter(Boolean))].join(' '),
    [...new Set([r.province, ...r.aliases, ...(extras.get(r.key) || [])])].join(' ')
  ]);
}

const teamStage = `<div class="team-stage"><img class="team-art" src="/images/brand/team-blue.webp" alt="렌치와 배관 장비를 든 하수구해결대 3인조" width="1536" height="1024" fetchpriority="high"></div>`;
const dispatchHours = `<div class="hero-eyebrow"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/></svg>24시간 365일 출동</div>`;
const basicRates = `<div class="rates">
      <div class="base-price">변기·세면대 단순 막힘 <strong>기본 <b>5만원</b>부터</strong></div>
      <div>하수구 단순 막힘 <strong>50,000원~ / 70,000원~</strong></div>
      <div>싱크대 단순 막힘 <strong>7만원부터</strong></div>
    </div>
    <div class="assurance"><span>작업 시 출장·점검비 0원</span><span>못 뚫으면 0원</span></div>`;

function regionHero(location, service, trail, guide = false) {
  const note = guide ? '신도시·주거단지·역세권·산업단지 이름과 실제 방문 주소를 함께 알려주세요.' : service?.priceNote;
  const subject = guide ? '배관 출동 안내' : service?.short;
  return `<section class="hero home region-hero">
  <div class="wrap intro">
    ${dispatchHours}
    <h1><span>${esc(location)}</span>${subject ? '<span class="region-service">'+esc(subject)+'</span>' : ''}하수구<em>해결대</em></h1>
    ${teamStage}
    <div class="region-cost">
      ${note ? '<div class="rates">'+note.split(' · ').map(part=>'<div>'+esc(part)+'</div>').join('')+'</div>' : basicRates}
    </div>
    ${actions()}
    <a class="region-switch" href="/regions">다른 출동지역 찾기 <span aria-hidden="true">→</span></a>
  </div>
</section>
<div class="wrap region-trail">${trail}</div>`;
}

function areaFinder(directory) {
  const titleTag = directory ? 'h1' : 'h2';
  return `<section class="area-finder${directory ? ' directory region-picker' : ''}" id="coverage">
    <div class="wrap">
      <div class="area-top">
        <div>${directory ? teamStage : ''}<span class="area-hours">24시간 365일 출동</span>
          <${titleTag}>우리 동네 출동지역</${titleTag}></div>
        <form class="area-form" action="/regions" aria-label="출동지역 선택" autocomplete="off">
          <select aria-label="시·도 선택" required><option value="">시·도 선택</option>
            ${provRows.map(p => p.key === 'jeonnam-gwangju'
    ? '<option value="gwangju">광주</option><option value="jeonnam">전남</option>'
    : `<option value="${esc(p.key)}">${esc(p.name)}</option>`).join('')}
          </select>
          <select aria-label="시·군·구 선택" disabled><option value="">시·군·구 선택</option></select>
          <select aria-label="읍·면·동·생활지역 선택" disabled><option value="">읍·면·동·생활지역 선택</option></select>
          <button type="submit">지역 보기</button>
        </form>
      </div>
      <div class="area-message" role="status" hidden></div>
      ${directory ? '' : '<a class="browse-all" href="/regions">전체 지역 보기 →</a>'}
    </div>
    <script src="/assets/area-search.js?v=4" defer></script>
  </section>`;
}

function renderLivingLinks() {
  return `<section class="section"><div class="wrap"><div class="section-head"><h2>신도시·생활지역 이름으로 찾기</h2><p>행정동과 평소 부르는 지역명으로 각각 출동 안내를 확인하세요.</p></div>
  <div class="link-pills">${[...livingGuides.values()].map(g=>`<a class="link-pill" href="${urlPath(g)}">${esc(g.name)} 안내</a>`).join('')}</div>
  <div class="province-grid" style="margin-top:20px">${provRows.map(p=>{
    const local=regionData.regions.filter(r=>r.kind==='life'&&r.key.split('/')[0]===p.key);
    return `<details class="province"><summary><strong>${esc(p.name)}</strong><span>신도시·생활지역 ${local.length}곳</span></summary><div class="districts">${local.map(r=>`<a href="${urlPath(r)}">${esc([r.city,r.name].filter(Boolean).join(' '))}</a>`).join('')}</div></details>`;
  }).join('')}</div></div></section>`;
}

function renderLivingGuide(guide) {
  const {area}=guide;
  const labels=['신도시·택지지구','아파트·주거단지','역세권·상권·주요 시설','산업단지·사업장'];
  const local=regionData.regions.filter(r=>area.provinces.includes(r.key.split('/')[0]));
  const byName=new Map();
  for(const r of local) {
    for(const name of [r.name,...areaAliases.terms(r)]) {
      if(!byName.has(name))byName.set(name,new Map());
      byName.get(name).set(r.key,r);
    }
  }
  const canonical=site.origin+urlPath(guide);
  const bodyHtml=`${regionHero(guide.name, null, `<nav class="breadcrumb" aria-label="현재 위치"><a href="/regions">전국 출동지역</a><span> › </span><span>${esc(guide.name)}</span></nav>`, true)}
    ${area.areas.map((group,i)=>`<section class="section ${i%2?'section-alt':''}"><div class="wrap"><div class="section-head"><h2>${esc(labels[i]||'생활지역 안내')}</h2></div><div class="link-pills">${group.split(',').map(n=>{
      n=n.trim(); const matches=[...(byName.get(n)?.values()||[])];
      return matches.length?matches.map(r=>`<a class="link-pill" href="${urlPath(r)}">${esc(n+(matches.length>1?' · '+r.city:''))}</a>`).join(''):`<span class="living-place">${esc(n)}</span>`;
    }).join('')}</div></div></section>`).join('')}
    <section class="section"><div class="wrap"><h2>읍·면·동·신도시별 출동 안내</h2><div class="link-pills">${local.filter(r=>r.kind==='city'||r.kind==='life').map(r=>`<a class="link-pill" href="${urlPath(r)}">${esc([r.city,r.name].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' '))}</a>`).join('')}</div></div></section>`;
  return layout({title:site.brand+' | '+guide.name+' 신도시·읍면동 배관 상담',description:area.name+' 신도시·주거단지·역세권·산업단지 배관 출동 안내. 365일 24시 상담 가능.',canonical,bodyHtml,smsArea:area.name});
}

function renderDirectory() {
  const title = `${site.brand} | 전국 365일 24시 출동 지역 안내`;
  const description = `24시간 365일 출동하는 ${site.brand}. 시·도, 시·군·구, 읍·면·동을 선택해 출동지역과 인근 작업사례를 확인하세요.`;
  const canonical = site.origin + '/regions';
  const order = ['seoul', 'gyeonggi', 'incheon', 'busan', 'daegu', 'ulsan', 'gyeongnam', 'gyeongbuk', 'daejeon', 'sejong', 'chungnam', 'chungbuk', 'jeonnam-gwangju', 'jeonbuk', 'gangwon'];
  const provinces = [...provRows].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  const bodyHtml = `${areaFinder(true)}
${renderLivingLinks()}
<section class="section area-list" id="province-list">
  <div class="wrap">
    <h2>시·도별로 찾기</h2>
    <div class="province-grid">
      ${provinces.map(p => {
    const cities = cityRows.filter(c => c.province === p.province);
    return `<details class="province" name="province">
          <summary><strong>${esc(p.name)}</strong><span>시·군·구 ${cities.length}곳</span></summary>
          <div class="districts"><a href="${urlPath(p)}">${esc(p.name)} 전체 보기 →</a>
            ${cities.map(c => `<a href="${urlPath(c)}">${esc(c.name)}</a>`).join('')}
          </div>
        </details>`;
  }).join('')}
    </div>
  </div>
</section>`;
  return layout({
    title, description, canonical,
    schemas: [breadcrumbJsonLd([['홈', site.origin + '/'], ['전국 출동지역', canonical]])],
    bodyHtml
  });
}

function renderWorkcasesList(sido = '', page = 1, city = '', q = '') {
  const {id,district,cities,selected,query,list,current,last,pageUrl,canonical,invalid} =
    archive.resolve(sido, page, city, q);
  const title = `${selected || '지역별'} 배관 작업사례 | ${site.brand}`;
  const description = `${site.brand}의 ${selected || '지역별'} 작업사진과 현장 기록입니다. 동네 이름으로 막힘·누수·동파 현장의 증상, 원인과 해결 방법을 살펴보세요.`;
  const choice = (name, href, active) =>
    `<a href="${esc(href)}"${active ? ' aria-current="page"' : ''}>${esc(name)}</a>`;
  const filters = id && !archive.areas.includes(id) && id !== 'jeonnam-gwangju' ? [...archive.areas,id] : archive.areas;
  const tabs = [choice('전체',archive.url(),!id && !query), ...filters.map(area =>
    choice(archive.label(area),archive.url(area),id === area))].join('');
  const picker = cities.length ? `<details class="case-districts">
    <summary>${esc(selected)}${district ? '' : ' 전체'} <span>시·군·구 선택</span></summary>
    <nav aria-label="시·군·구 선택">${choice('전체',archive.url(id),!district)}
      ${cities.map(([key,name]) => choice(name,archive.url(id,key),district === key)).join('')}
    </nav>
  </details>` : '';
  const groups = new Map();
  for (const c of list) {
    const area = archive.areaId(c.cityKey);
    if (!groups.has(area)) groups.set(area, []);
    groups.get(area).push(c);
  }
  const stories = posts.filter(p => {
    if (invalid || (query && !archive.matches(p.location, query))) return false;
    return (!id || (id === 'jeonnam-gwangju' ? p.sidoKey : archive.areaId(p.key)) === id) &&
      (!district || archive.districtMatches(district,p.cityKey.split('/')[1]));
  });
  const photos = [...groups].map(([area, items]) => `<section class="case-group">
    <div class="case-group-head">
      <h2>${esc(selected && id === area ? selected : archive.label(area))} 작업사례</h2>
      ${!id || id !== area ? `<a href="${esc(archive.url(area))}">시·군·구별 보기 →</a>` : ''}
    </div>
    <div class="grid-3 case-grid">${items.map(c => renderCaseCard(c)).join('')}</div>
  </section>`).join('');
  const pagination = last > 1 ? `<nav class="case-pages" aria-label="작업사례 페이지">
    ${current > 1 ? `<a rel="prev" href="${esc(pageUrl(current-1))}">← 이전 사진</a>` : ''}
    ${current < last ? `<a rel="next" href="${esc(pageUrl(current+1))}">다음 사진 →</a>` : ''}
  </nav>` : '';
  const bodyHtml = `
<section class="archive-intro">
  <div class="wrap">
    <div class="archive-heading">
      <div><h1>지역별 <em>작업사례</em></h1>
        <p>${selected ? esc(selected) + ' 내에서 검색합니다. 다른 지역은 전체를 선택하세요.' : '시·도를 선택하거나 동네 이름으로 검색하세요.'}</p></div>
      <form action="/workcases" method="get" role="search" aria-label="작업지역 검색">
        ${id ? `<input type="hidden" name="sido" value="${esc(id)}">` : ''}
        ${district ? `<input type="hidden" name="city" value="${esc(district)}">` : ''}
        <input type="search" name="q" maxlength="60" value="${esc(query)}" aria-label="작업지역" placeholder="${district ? '선택한 시·군·구 내 동네 검색' : id ? '선택한 시·도 내 지역 검색' : '시·군·구 또는 동네 이름'}" enterkeyhint="search" required>
        <button type="submit">검색</button>
      </form>
    </div>
    <nav class="case-provinces" aria-label="시·도 선택">${tabs}</nav>
    ${picker}
  </div>
</section>
<div class="wrap case-results">
  ${query ? `<p class="query-line"><strong>‘${esc(query)}’ 검색 결과</strong><a href="${esc(archive.url(id,district))}">검색 초기화</a></p>` : ''}
  ${photos}
  ${!photos && !stories.length ? `<div class="no-results"><h2>일치하는 작업사례가 없습니다</h2>
    <p>${selected ? esc(selected) + ' 출장 상담은 전화나 카카오톡으로 문의해 주세요.' : '시·군·구 이름으로 범위를 넓혀 검색해 보세요.'}</p>
    ${id ? `<a class="service-more-link" href="${esc(archive.url('','',query))}">전체 지역에서 찾기 →</a>` : ''}
    <a class="service-more-link" href="/regions">출동 가능 지역 찾기 →</a></div>` : ''}
  ${pagination}
  ${renderPosts(stories)}
</div>`;
  const schemas = [breadcrumbJsonLd([['홈', site.origin + '/'], ['지역별 작업사례', site.origin + '/workcases']])];
  if (list.length) schemas.push(caseListSchema(list, (selected || '지역별') + ' 작업사례'));
  return layout({title,description,canonical,schemas,bodyHtml,noindex:Boolean(query || invalid || !list.length)});
}

function renderWorkcaseDetail(slug) {
  const c = workcaseBySlug.get(slug);
  if (!c) return null;
  const canonical = `${site.origin}/workcases/${c.slug}`;
  const title = `${site.brand} | ${c.title}`;
  const description = `${c.summary} 작업 시 출장비 0원 · 못 뚫으면 0원 ${site.brand}.`;
  const reg = regions.get(c.cityKey + '/' + c.dong) || regions.get(c.regionKey);
  const svcObj = content.services[c.service] || null;
  const info = caseReport(c);
  const facts = [
    ['작업지역', c.location], ['건물 유형',info.building], ['작업 위치',info.place],
    ['발생 증상', c.symptom], ['사용 장비',c.equipment], ['작업 일자',c.date],
    ['작업 시간',info.duration], ['실제 결제 금액',info.payment]
  ].filter(([, value]) => value);
  const steps = [['원인',info.cause],['해결 과정',info.process || c.summary],['재발 방지와 관리',info.prevention]]
    .filter(([, value]) => value);
  const related = pickCases(c.regionKey, c.service, 4).filter(x => x.slug !== c.slug).slice(0, 3);
  const crumbs = [['홈', site.origin + '/'], ['실제 작업사례', site.origin + '/workcases'], [c.title, canonical]];

  const bodyHtml = `
<section class="hero">
  <div class="wrap">
    <nav class="breadcrumb"><a href="/">홈</a> <span>›</span> <a href="/workcases">작업사례</a> <span>›</span> <span>${esc(c.location)}</span></nav>
    <div class="hero-eyebrow">${esc(c.location)} · ${esc(c.date)}</div>
    <h1>${esc(c.title)}</h1>
    <p class="hero-sub">${esc(c.summary)}</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="case-detail-grid">
      <figure class="case-detail-photo">
        <a href="${esc(c.image)}" target="_blank" rel="noopener" aria-label="${esc(c.location)} 작업 사진 원본 보기 (새 창)">
          <img width="800" height="800" src="${esc(c.image)}" alt="${esc(c.title)} 현장 사진">
          <span>원본 보기 ↗</span>
        </a>
      </figure>
      <div class="card">
        <h2 class="record-heading">현장 작업 정보</h2>
        <dl class="work-facts">${facts.map(([name,value]) => `<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
        <p class="cost-guide">작업 시 출장·점검비 0원 · 못 뚫으면 0원</p>
        <div class="link-pills">
          ${caseLink(c.cityKey)}
          ${reg ? `<a class="link-pill" href="${urlPath(reg)}">${esc(reg.kind === 'city' ? reg.name : c.location)} 출동 안내 보기</a>` : ''}
          ${svcObj ? `<a class="link-pill" href="/services/${esc(svcObj.key)}">${esc(svcObj.short)} 작업 방식 보기</a>` : ''}
          <a class="link-pill" href="/pricing">표준 비용표 보기</a>
        </div>
      </div>
    </div>

    <section class="work-report-block">
      <h2>현장 진단과 해결 과정</h2>
      <div class="work-steps">
        ${steps.map(([name,value]) => `<article class="step-card">
          <h3>${esc(name)}</h3><p>${esc(value)}</p>
        </article>`).join('')}
      </div>
    </section>
    ${renderPosts(posts.filter(p => p.key === c.regionKey && p.service === c.service))}

    ${related.length ? `<div style="margin-top:42px"><h2 style="margin-bottom:18px">다른 작업사례</h2><div class="grid-3 case-rail">${related.map(c => renderCaseCard(c)).join('')}</div></div>` : ''}
  </div>
</section>`;

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: c.title,
      mainEntityOfPage:canonical,
      description:c.summary,
      contentLocation:{'@type':'Place',name:c.location},
      about:{'@type':'Service',name:svcObj?.name || c.symptom},
      articleBody:steps.map(([name,value])=>name+' · '+value).join(' '),
      image: site.origin + c.image,
      datePublished: c.date,
      author: { '@type': 'Organization', '@id':site.origin+'/#organization', name: site.brand, url:site.origin },
      publisher: { '@type': 'Organization', '@id':site.origin+'/#organization', name: site.brand, url: site.origin, logo: `${site.origin}/images/brand/logo-full.jpg` }
    },
    breadcrumbJsonLd(crumbs)
  ];
  return layout({ title, description, canonical, ogImage: site.origin + c.image, schemas, bodyHtml });
}

function renderServicePage(serviceKey) {
  const svc = content.services[serviceKey];
  if (!svc) return null;
  const detail = content.serviceDetails[serviceKey] || content.serviceDetails.drain;
  const canonical = `${site.origin}/services/${svc.key}`;
  const title = `${site.brand} | ${svc.name}·${svc.short} 작업 방식·장비·비용 안내`;
  const description = `${svc.summary} ${svc.priceNote}. 작업 시 출장·점검비 0원 · 못 뚫으면 0원 ${site.brand}.`;
  const cases = workcases.filter(c => c.service === svc.key).slice(0, 6);
  const faqs = [...svc.faq, ...content.baseFaqs.slice(0, 3)];
  const crumbs = [['홈', site.origin + '/'], ['서비스 안내', site.origin + '/#services'], [svc.short, canonical]];
  const otherServices = Object.values(content.services).filter(x => x.key !== svc.key);

  const bodyHtml = `
<section class="hero">
  <div class="wrap">
    <nav class="breadcrumb" aria-label="현재 위치">
      <a href="/">홈</a> <span>›</span> <a href="/#services">서비스 안내</a> <span>›</span> <span>${esc(svc.short)}</span>
    </nav>
    <div class="hero-eyebrow">${esc(svc.badge)} · 365일 24시간 출동</div>
    <h1>${esc(svc.short)}<br><em>원인 진단부터 끝까지 해결</em></h1>
    <p class="hero-sub">${esc(svc.summary)}</p>
    <p class="primary-area">비용 기준 <strong>${esc(svc.priceNote)}</strong></p>
    ${actions()}
    <div class="trust-strip">
      <div class="trust-item"><strong>출장·점검비 0원</strong><span>작업 진행 시 출장비 무료</span></div>
      <div class="trust-item"><strong>못 뚫으면 0원</strong><span>해결 못 하면 비용 미청구</span></div>
      <div class="trust-item"><strong>사전 견적 동의</strong><span>작업 전 투명한 비용 고지</span></div>
      <div class="trust-item"><strong>전용 장비 출동</strong><span>${esc(detail.equip.slice(0, 2).join('·'))}</span></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">WORK PROCESS</span>
      <h2>${esc(svc.short)} 4단계 작업 방식</h2>
      <p>대응 현장: ${esc(detail.sites)}</p>
    </div>
    <div class="step-grid-4">
      ${detail.steps.map(([st, sd]) => `<article class="step-card">
        <span class="step-badge">${esc(st.slice(0, 2))}</span>
        <h3>${esc(st.slice(3))}</h3>
        <p>${esc(sd)}</p>
      </article>`).join('')}
    </div>
    <div class="insight-box" style="margin-top:24px">
      <h3>${esc(svc.short)} 투입 전문 장비</h3>
      <div class="link-pills">${detail.equip.map(eq => `<span class="link-pill">${esc(eq)}</span>`).join('')}</div>
    </div>
  </div>
</section>

<section class="section section-alt">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">FIELD CASES</span>
      <h2>${esc(svc.short)} 실제 작업사례</h2>
      <p>사진을 누르면 발생 증상·원인 진단·작업 과정·완료 확인 리포트를 보실 수 있습니다.</p>
    </div>
    <div class="grid-3 case-rail">${cases.map(c => renderCaseCard(c)).join('')}</div>
    <div class="area-more"><a class="service-more-link" href="/workcases">지역별 작업사례 보기 →</a></div>
    ${renderPosts(posts.filter(p=>p.service === serviceKey))}
  </div>
</section>

<section id="pricing" class="section">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">PRICING</span>
      <h2>${esc(svc.short)} 및 표준 비용 안내</h2>
      <p>현장 점검 후 필요한 작업 범위와 금액을 먼저 안내하고 동의 후에만 시공합니다.</p>
    </div>
    ${renderPricingGrid()}
  </div>
</section>

<section id="faq" class="section section-alt">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">FAQ</span>
      <h2>${esc(svc.short)} 자주 묻는 질문</h2>
    </div>
    ${renderFaqList(faqs)}
    <div class="insight-box" style="margin-top:28px">
      <h3>다른 서비스 안내 바로가기</h3>
      <div class="link-pills">${otherServices.map(s => `<a class="link-pill" href="/services/${esc(s.key)}">${esc(s.short)}</a>`).join('')}</div>
    </div>
  </div>
</section>`;

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `${site.brand} ${svc.short}`,
      description,
      areaServed: { '@type': 'Country', name: '대한민국' },
      provider: { '@type': 'Plumber', '@id':site.origin+'/#organization', name: site.brand, url: site.origin, ...(hasPhone ? { telephone: site.phone } : {}) }
    },
    caseListSchema(cases, '지역별 작업사례'),
    breadcrumbJsonLd(crumbs),
    faqJsonLd(faqs)
  ];

  return layout({ title, description, canonical, schemas, bodyHtml, smsService:serviceKey });
}

function renderStaticPage(page) {
  if (page === 'pricing') {
    const title = `${site.brand} | 투명 표준 가격표 안내`;
    const description = `작업 시 출장비 0원, 못 뚫으면 0원. 변기·세면대 단순 막힘 5만원~, 하수구 50,000원~ / 70,000원~, 싱크대 7만원~, 내시경·악취진단 10만원~, 배관 샤프트 ${content.advancedPrices.shaft/10000}만원~, 변기 탈거 ${content.advancedPrices.removal/10000}만원~ | ${site.brand}.`;
    const canonical = site.origin + '/pricing';
    return layout({
      title, description, canonical,
      schemas: [breadcrumbJsonLd([['홈', site.origin + '/'], ['비용 안내', canonical]])],
      bodyHtml: `<section class="hero"><div class="wrap"><div class="hero-eyebrow">24시간 365일 출동</div><h1>변기·세면대 단순 막힘<br><em>기본 5만원부터</em></h1><p class="hero-sub">하수구 단순 막힘은 작업에 따라 5만원 또는 7만원부터 시작합니다. 싱크대 단순 막힘은 7만원부터입니다. 작업 전 견적을 안내하고 동의를 받은 뒤 진행합니다. 막힘을 해결하지 못하면 비용은 0원입니다.</p></div></section><section class="section"><div class="wrap">${renderPricingGrid()}</div></section>`
    });
  }
  const title = `${site.brand} | 브랜드 소개 · 보유 장비 및 시공 안내`;
  const description = `${site.brand}는 배관 내시경·플렉스 샤프트·고압세척·누수탐지·동파해빙 전문 장비를 갖추고 전국 365일 24시 출동하는 하수구·배관 해결 전문팀입니다.`;
  const canonical = site.origin + '/about';
  const aboutSteps = [
    ['01 24시 접수·출동', '전화 또는 카카오톡으로 증상과 지역을 알려주시면 가장 가까운 전담 장비 차량이 신속히 출동합니다.'],
    ['02 내시경 원인 진단', '눈대중 추측 대신 배관 내시경·공압 장비로 막힘 위치와 원인을 고객님 눈으로 직접 확인시켜 드립니다.'],
    ['03 사전 견적 후 시공', '현장 상태에 꼭 필요한 작업 범위와 투명한 비용을 먼저 설명하고, 고객님 동의 후에만 시공합니다.'],
    ['04 전후 확인·깔끔 마감', '작업 완료 후 배관 내부 통수 상태와 물샘 여부를 반복 점검하고 바닥 물기 정리까지 마칩니다.']
  ];
  return layout({
    title, description, canonical,
    schemas: [breadcrumbJsonLd([['홈', site.origin + '/'], ['브랜드 소개', canonical]])],
    bodyHtml: `<section class="hero"><div class="wrap"><div class="hero-eyebrow">ABOUT US</div><h1>원인부터 끝까지 해결하는 <em>${esc(site.brand)}</em></h1><p class="hero-sub">${esc(site.promise)}</p></div></section>
<section class="section">
  <div class="wrap">
    <div class="about-brand-grid">
      <figure class="brand-poster"><img src="/images/brand/logo-full.jpg" alt="${esc(site.brand)} 공식 브랜드 로고" loading="lazy"></figure>
      <div class="insight-box">
        <h3>${esc(site.brand)} 3대 운영 원칙</h3>
        <ul>
          <li><strong>정확한 원인 진단:</strong> 단순 임시 관통 대신 배관 내시경으로 막힘 원인과 구간을 고객님 눈으로 직접 확인합니다.</li>
          <li><strong>투명한 사전 견적:</strong> 현장 점검 후 필요한 작업 범위와 비용을 먼저 안내하고 동의 후에만 시공합니다.</li>
          <li><strong>책임 해결 보장:</strong> 작업 진행 시 출장·점검비는 무료이며, 뚫지 못하면 비용을 절대 받지 않습니다.</li>
        </ul>
      </div>
    </div>
  </div>
</section>
<section class="section section-alt">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">EQUIPMENT</span>
      <h2>보유 전문 장비 라인업</h2>
      <p>가정집 단순 막힘부터 상가 주방 고압세척·정밀 누수탐지까지 전용 장비를 상시 탑재하고 출동합니다.</p>
    </div>
    <div class="grid-3 equip-grid">
      ${content.equipments.map(([en, ed], i) => `<article class="card">
        <span class="step-badge">0${i + 1}</span>
        <h3>${esc(en)}</h3>
        <p>${esc(ed)}</p>
      </article>`).join('')}
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="section-head">
      <span class="section-kicker">PROCESS</span>
      <h2>표준 4단계 현장 시공 절차</h2>
    </div>
    <div class="step-grid-4">
      ${aboutSteps.map(([st, sd]) => `<article class="step-card">
        <span class="step-badge">${esc(st.slice(0, 2))}</span>
        <h3>${esc(st.slice(3))}</h3>
        <p>${esc(sd)}</p>
      </article>`).join('')}
    </div>
    <div class="insight-box" style="margin-top:28px">
      <h3>주요 서비스별 상세 안내</h3>
      <div class="link-pills">${Object.values(content.services).map(s => `<a class="link-pill" href="/services/${esc(s.key)}">${esc(s.short)}</a>`).join('')}</div>
    </div>
  </div>
</section>`
  });
}

function sitemapGroups() {
  const servicePages = Object.keys(content.services).map(k => `/services/${k}`);
  const core = ['/', '/regions', '/workcases', '/pricing', '/about', ...servicePages, ...[...livingGuides.values()].map(g=>urlPath(g))];
  const regionsList = regionData.regions.map(r => urlPath(r));
  const servicesList = cityRows.flatMap(c => Object.keys(content.services).map(s => urlPath(c, s)));
  const casesList = workcases.map(c => `/workcases/${c.slug}`);
  return { core, regions: regionsList, services: servicesList, cases: casesList };
}

function renderSitemap(section = '') {
  const today = new Date().toISOString().slice(0, 10);
  if (!section) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${site.origin}/sitemap-core.xml</loc><lastmod>${today}</lastmod></sitemap>
  <sitemap><loc>${site.origin}/sitemap-regions.xml</loc><lastmod>${today}</lastmod></sitemap>
  <sitemap><loc>${site.origin}/sitemap-services.xml</loc><lastmod>${today}</lastmod></sitemap>
  <sitemap><loc>${site.origin}/sitemap-cases.xml</loc><lastmod>${today}</lastmod></sitemap>
</sitemapindex>`;
  }
  const groups = sitemapGroups();
  const urls = groups[section] || [];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(p => `  <url><loc>${site.origin}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>`;
}

function renderRss() {
  const latest = workcases.slice().reverse().slice(0, 50);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>${esc(site.brand)} 지역별 작업사례</title>
  <link>${site.origin}/</link>
  <description>${esc(site.promise)}</description>
  <language>ko</language>
${latest.map(c => `  <item>
    <title>${esc(c.title)}</title>
    <link>${site.origin}/workcases/${c.slug}</link>
    <guid>${site.origin}/workcases/${c.slug}</guid>
    <pubDate>${new Date(c.date + 'T09:00:00+09:00').toUTCString()}</pubDate>
    <description>${esc(c.summary)}</description>
  </item>`).join('\n')}
</channel>
</rss>`;
}

function renderLlmsTxt() {
  return `# ${site.brand} (${site.domain})

> 전국 365일 24시간 하수구막힘·싱크대막힘·변기막힘·세면대막힘·고압세척·누수탐지·동파해빙 전문팀

## 핵심 안내
- 공식 사이트: ${site.origin}/
${hasPhone ? '- 대표 전화: ' + site.phone : site.hours}
- 비용 원칙: 작업 시 출장·점검비 무료 / 못 뚫으면 비용 0원 / 사전 견적 동의 후 시공
## 표준 비용
${content.pricingItems.map(([n,p,d])=>`- ${n}: ${p} (${d})`).join('\n')}

## 사이트 구조
- 전국 출동지역 안내: ${site.origin}/regions
- 시·군·구 증상별 안내: ${site.origin}/sitemap-services.xml
- 자주 묻는 질문: ${site.origin}/#faq
- 공식 블로그: ${BLOG_URL}
- 지역별 작업사례: ${site.origin}/workcases
${archive.areas.map(id => `- ${archive.label(id)} 작업사례: ${site.origin}${archive.url(id)}`).join('\n')}
- 개별 작업사례: ${site.origin}/sitemap-cases.xml
- 표준 가격표: ${site.origin}/pricing
- 브랜드 소개: ${site.origin}/about
- 전체 사이트맵: ${site.origin}/sitemap.xml
- RSS 피드: ${site.origin}/rss.xml
`;
}

module.exports = {
  areaIndex,
  parseRegionRoute, urlPath, renderHome, renderRegion, renderDirectory,
  renderWorkcasesList, renderWorkcaseDetail, renderServicePage, renderStaticPage, renderLivingGuide,
  renderSitemap, renderRss, renderLlmsTxt, sitemapGroups
};

