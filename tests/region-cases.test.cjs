'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const render = require('../lib/renderer.cjs');
const report = require('../lib/case-report.cjs');
const cases = require('../lib/workcases-data.json');
const site = require('../lib/site-config.cjs');
const router = require('../api/router.js');
const records = new Map(cases.map(c => [c.slug, c]));

const unescape = s => s.replaceAll('&quot;', '"').replaceAll('&#39;', "'")
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const text = s => unescape(s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim());
const main = html => html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
const links = html => [...main(html).matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, body]) => ({
  attrs, body, href:unescape(attrs.match(/\bhref="([^"]*)"/)?.[1] || '')
}));
const schema = (html, type) => [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
  .map(m => JSON.parse(m[1])).find(s => s['@type'] === type);

function checkCards(html) {
  return links(html).filter(a => a.href.startsWith('/workcases/') && a.body.includes('<img')).map(a => {
    const slug = a.href.split('/').pop();
    const c = records.get(slug);
    assert.ok(c, a.href);
    assert.ok(a.body.includes('src="' + c.image + '"'), slug);
    // The picture's own location must be readable outside the image and teaser.
    const copy = text(a.body.replace(/<p\b[^>]*>.*?<\/p>/gs, ''));
    assert.ok(copy.includes('작업지역') && copy.includes(c.location), slug + ': ' + copy);
    return slug;
  });
}

function allPages(sido = '', city = '', query = '') {
  const result = [];
  for (let page = 1; page <= cases.length; page++) {
    const html = render.renderWorkcasesList(sido, page, city, query);
    const ids = checkCards(html);
    result.push(...ids);
    if (ids.length) {
      const items = schema(html, 'ItemList').itemListElement;
      assert.deepEqual(items.map(i => i.url), ids.map(id => site.origin + '/workcases/' + id));
    }
    const next = links(html).find(a => /rel="next"/.test(a.attrs));
    if (!next) return result.sort();
    const url = new URL(next.href, site.origin);
    assert.equal(url.pathname, '/workcases');
    assert.equal(url.searchParams.get('page'), String(page + 1));
    for (const [key,value] of Object.entries({sido, city, q:query})) {
      if (value) assert.equal(url.searchParams.get(key), value);
    }
  }
  assert.fail('Archive pagination did not terminate');
}
const expected = predicate => cases.filter(predicate).map(c => c.slug).sort();

test('The index and regional indexes each preserve every photo link exactly once', () => {
  const ids = cases.map(c => c.slug).sort();
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(allPages(), ids);
  const areas = new Set(links(render.renderWorkcasesList()).filter(a => a.href.startsWith('/workcases?sido='))
    .map(a => new URL(a.href, site.origin).searchParams.get('sido')));
  assert.deepEqual([...areas].flatMap(area => allPages(area)).sort(), ids);
  assert.deepEqual(render.sitemapGroups().cases.slice().sort(), ids.map(id => '/workcases/' + id));
});

test('Gwangju, Jeonnam and Gyeonggi Gwangju are separate, with legacy combined links still working', () => {
  assert.deepEqual(allPages('gwangju'), expected(c => c.area === '광주'));
  assert.deepEqual(allPages('jeonnam'), expected(c => c.area === '전남'));
  assert.deepEqual(allPages('jeonnam-gwangju'), expected(c => c.sidoKey === 'jeonnam-gwangju'));
  assert.deepEqual(allPages('gyeonggi','광주시'), expected(c => c.cityKey === 'gyeonggi/광주시'));
  assert.deepEqual(allPages('','','광주광역시'), expected(c => c.area === '광주'));
  assert.deepEqual(allPages('','','경기도 광주시'), expected(c => c.cityKey === 'gyeonggi/광주시'));
});

test('Neighborhood and district search distinguish identical names and preserve location-specific blog links', () => {
  assert.deepEqual(allPages('','','정자동'), expected(c => c.dong === '정자동'));
  assert.deepEqual(allPages('','','경기도 성남시 분당구 정자동'), expected(c => c.location === '경기 성남시 분당구 정자동'));
  assert.deepEqual(allPages('seoul','관악구'), expected(c => c.cityKey === 'seoul/관악구'));
  assert.deepEqual(allPages('','','경기'), expected(c => c.area === '경기'));
  const search = q => render.renderWorkcasesList('',1,'',q);
  assert.match(main(search('화곡동')), /mnf6560\/224521252599/);
  assert.match(main(search('분당구 정자동')), /mnf6560\/224523226428/);
  assert.doesNotMatch(main(search('수원시 정자동')), /mnf6560\/224523226428/);
  const empty = search('검색결과없음 <동네> & "지역"');
  assert.deepEqual(checkCards(empty), []);
  assert.doesNotMatch(empty, /<동네>/);
  assert.match(text(main(empty)), /없습니다|없어요|찾을 수 없/);
  assert.match(empty, /noindex/);
});

test('Router passes district, page and Korean search parameters through', () => {
  for (const query of [{sido:'gyeonggi',city:'성남시-분당구'}, {sido:'gyeonggi',page:'2'}, {q:'정자동'}]) {
    const res = {setHeader(){}, status(code){assert.equal(code,200);return this;},send(html){return html;}};
    const html = router({query:{kind:'workcases', ...query}},res);
    assert.deepEqual(checkCards(html), checkCards(render.renderWorkcasesList(query.sido,query.page,query.city,query.q)));
  }
});

test('Town pages keep six distinct, properly attributed photos and show local records first', () => {
  for (const key of ['gyeonggi/성남시-분당구/정자동','gyeonggi/수원시-장안구/정자동',
    'seoul/관악구/신림동','gyeonggi/시흥시/화정동','jeonnam-gwangju/광산구/수완동']) {
    const html = render.renderRegion(render.parseRegionRoute(key).region);
    const ids = checkCards(html);
    assert.equal(ids.length, 6);
    assert.equal(new Set(ids).size, 6);
    const local = expected(c => c.regionKey === key);
    assert.deepEqual(ids.slice(0, local.length).sort(),local);
    assert.ok(links(html).some(a => a.href.startsWith('/workcases?') &&
      new URL(a.href,site.origin).searchParams.get('city') === key.split('/')[1]),key);
  }
});

test('Detail pages keep source locations, images, equipment and real district links', () => {
  for (const c of cases) {
    const html = render.renderWorkcaseDetail(c.slug);
    const copy = text(main(html));
    const info = report(c);
    assert.equal(schema(html,'Article').contentLocation.name,c.location);
    assert.ok(main(html).includes('src="' + c.image + '"'));
    assert.ok(links(html).some(a => a.href === c.image));
    for (const value of [c.location,c.equipment,info.cause,info.process,info.prevention]) {
      assert.ok(value && copy.includes(value),c.slug + ': ' + value);
    }
    assert.equal(copy.includes('건물 유형'),Boolean(info.building));
    assert.equal(copy.includes('실제 결제 금액'),Boolean(info.payment));
    assert.equal(copy.includes('작업 시간'),Boolean(info.duration));
    const district = links(html).find(a => a.href.startsWith('/workcases?') && a.href.includes('city='));
    assert.ok(district,c.slug);
    const params = new URL(district.href,site.origin).searchParams;
    assert.ok(allPages(params.get('sido'), params.get('city')).includes(c.slug),c.slug);
  }
});

test('Missing or ambiguous source values do not become specific claims', () => {
  const sample = {symptom:cases[0].symptom,summary:'인근 아파트와 빌라 사이에서 접수'};
  for (const value of Object.values(report(sample))) assert.equal(value,'');
  const actual = report({...sample,building:'상가',durationMinutes:35,paidAmount:70000});
  assert.equal(actual.building,'상가');
  assert.equal(actual.duration,'35분');
  assert.equal(actual.payment,'70,000원');
  assert.equal(report({paidAmount:0}).payment,'0원');
  assert.equal(report({paidAmount:-1,durationMinutes:0}).duration,'');
  assert.equal(report({paidAmount:-1}).payment,'');
});

test('All 50 distinct home FAQ answers match the public JSON-LD exactly', () => {
  const html = render.renderHome();
  const questions = schema(html,'FAQPage').mainEntity.map(q => [q.name, q.acceptedAnswer.text]);
  assert.equal(questions.length,50);
  assert.equal(new Set(questions.map(([q]) => q)).size,50);
  const faq = main(html).split('id="faq"').at(-1);
  const visible = [...faq.matchAll(/<details\b[^>]*>(.*?)<\/details>/gs)]
    .map(([,item]) => item.split('</summary>').map(text));
  assert.equal(visible.length, questions.length);
  for (const [question, answer] of questions) {
    assert.ok(answer && visible.some(([q,a]) => q === question && a === answer),question);
  }
  assert.ok(links(html).some(a => a.href === '/workcases' && text(a.body).includes('지역별')));
});

test('Work totals do not appear on the home, region, archive, service or AI guide', () => {
  const pages = [render.renderHome(),render.renderRegion(render.parseRegionRoute('seoul/관악구/신림동').region),
    render.renderWorkcasesList(), render.renderWorkcasesList('seoul'),render.renderWorkcasesList('gyeongbuk'),
    render.renderServicePage('sink'),render.renderLlmsTxt()];
  for (const html of pages) {
    assert.doesNotMatch(html, /\d+\s*건(?:\s|<|\)|"|$)|전국 전체\s*\(\d+\)|(?:서울|경기|경북)\s*\(\d+\)/);
  }
});

test('A city includes all its districts, but a district cannot return neighboring municipalities', () => {
  const city = '성남시';
  const cityCases = expected(c=>c.cityKey.startsWith('gyeonggi/성남시-'));
  assert.deepEqual(allPages('gyeonggi',city),cityCases);
  assert.deepEqual(allPages('gyeonggi','성남시-분당구','정자동'),['case-069']);
  assert.deepEqual(allPages('gyeonggi','수원시-장안구','정자동'),['case-077']);
  assert.deepEqual(allPages('gyeonggi','수원시-팔달구'),[]);
  assert.deepEqual(allPages('sejong'),[]);
  assert.deepEqual(allPages('seoul','관악구','강남구'),[]);
  assert.deepEqual(allPages('seoul','성남시-분당구'),[]);
  assert.deepEqual(allPages('gyeonggi','광주시','수완동'),[]);
  const cityHtml=render.renderRegion(render.parseRegionRoute('gyeonggi/성남시').region);
  assert.ok(links(cityHtml).some(a=>a.href.includes('city=') && new URL(a.href,site.origin).searchParams.get('city')===city));
  const search=render.renderWorkcasesList('gyeonggi',1,'성남시-분당구');
  assert.match(search,/name="city" value="성남시-분당구"/);
  assert.match(search,/name="sido" value="gyeonggi"/);
});

test('Only the correct town shows the linked field report and its visible summary', () => {
  for (const [key, id, symptoms] of [
    ['seoul/강서구/화곡동','224521252599','싱크대 아래로 물이 넘쳤습니다'],
    ['gyeonggi/성남시-분당구/정자동','224523226428','욕실과 세탁실 배수구가 동시에 역류했습니다']
  ]) {
    const html = render.renderRegion(render.parseRegionRoute(key).region);
    const [post] = schema(html,'Service').subjectOf;
    assert.equal(post.url,'https://blog.naver.com/mnf6560/' + id);
    assert.ok(post.description.includes(symptoms));
    const beforeDistrict = main(html).split('data-case-scope="district"')[0];
    assert.ok(beforeDistrict.includes(post.description) && beforeDistrict.includes(post.url));
    assert.ok(post.contentLocation.name.endsWith(key.split('/').pop()));
  }
  for (const key of ['seoul/강서구/화곡1동','gyeonggi/수원시-장안구/정자동','gyeonggi/수원시-팔달구/인계동']) {
    const html = render.renderRegion(render.parseRegionRoute(key).region);
    assert.equal(schema(html,'Service').subjectOf,undefined);
    assert.doesNotMatch(main(html), /class="field-stories"/);
  }
});

test('Living areas use the linked district for both the gallery and its archive link', () => {
  for (const [area, district] of [['동탄신도시','동탄구'],['봉담','효행구'],['병점','병점구'],['향남','만세구']]) {
    const region = render.parseRegionRoute('gyeonggi/화성시/' + area).region;
    const html = render.renderRegion(region);
    const city = '화성시-' + district;
    assert.ok(main(html).includes('화성시 ' + district + ' 작업사진'));
    assert.ok(links(html).some(a => a.href.startsWith('/workcases?') &&
      new URL(a.href,site.origin).searchParams.get('city') === city));
    assert.equal(schema(html,'ItemList'),undefined);
  }
});

test('Local photo sections and search schema respect the page boundary across all region and service URLs', () => {
  const routes=render.sitemapGroups();
  const byKey=new Map();
  function add(key,c){
    if(!byKey.has(key))byKey.set(key,new Set());
    byKey.get(key).add(c.slug);
  }
  for (const c of cases) {
    add(c.sidoKey,c);
    add(c.cityKey,c);
    const [province, district] = c.cityKey.split('/');
    add(province+'/'+district.split('-')[0],c);
    add(c.regionKey,c);
    add(c.cityKey+'/'+c.dong,c);
  }
  const seen = new Set();
  for(const path of [...routes.regions,...routes.services]){
    const {region,service}=render.parseRegionRoute(path.slice('/regions/'.length));
    const html=render.renderRegion(region,service);
    const correct = byKey.get(region.key) || new Set();
    const rail=main(html).split('class="section area-cases"')[1].split('</section>')[0];
    const own = rail.split('data-case-scope="').filter(part=>part.startsWith('local"'))
      .flatMap(part=>[...part.matchAll(/href="\/workcases\/(case-\d+)"/g)].map(v=>v[1]));
    assert.equal(own.length,Math.min(6,correct.size),region.key);
    for(const slug of own){assert.ok(correct.has(slug),region.key+' '+slug);seen.add(slug);}
    const schemaIds=(schema(html,'ItemList')?.itemListElement || []).map(it=>it.url.split('/').pop());
    assert.deepEqual(schemaIds,own,region.key);
    const all=[...rail.matchAll(/href="\/workcases\/(case-\d+)"/g)].map(v=>v[1]);
    assert.equal(all.length,6,region.key);
    assert.equal(new Set(all).size,6,region.key);
    assert.doesNotMatch(rail,/<details\b[^>]*\bopen\b/,region.key);
    const beforeDrawer=rail.split('<details')[0];
    const visible=[...beforeDrawer.matchAll(/href="\/workcases\/(case-\d+)"/g)].map(v=>v[1]);
    assert.deepEqual(visible.slice(0,own.length),own,region.key);
    if (visible.length < 6) {
      assert.match(rail,/<div data-nosnippet><details class="company-photos" data-case-scope="company">/);
      assert.match(rail,/<summary>하수구해결대 다른 지역 작업사진<\/summary>/);
    }
    if (['province','city'].includes(region.kind)) {
      assert.deepEqual(visible,own,region.key);
    } else {
      let parent = region.key.split('/').slice(0,2).join('/');
      const districts = new Set((region.officialKeys || []).map(k=>k.split('/').slice(0,2).join('/')));
      const [only] = districts;
      if (districts.size === 1 && only.startsWith(parent+'-')) parent=only;
      const allowed = new Set([...correct,...(byKey.get(parent) || [])]);
      assert.equal(visible.length,Math.min(6,allowed.size),region.key);
      for (const slug of visible) assert.ok(allowed.has(slug),region.key+' '+slug);
      if (!visible.length && !beforeDrawer.includes('class="field-stories"')) {
        assert.match(beforeDrawer,/class="area-contact"/,region.key);
      }
    }
  }
  assert.equal(seen.size,cases.length);
});
