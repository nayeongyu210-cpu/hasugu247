'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const renderer = require('../lib/renderer.cjs');
const {regions} = require('../lib/region-registry.cjs');
const index = new Map(regions.map(r=>[r.key,r]));
const addressFor = require('../lib/address-guide.cjs').createAddressGuide(index,require('../lib/area-aliases.cjs').buildIndex(regions));
const render = key => {
  const {region,service} = renderer.parseRegionRoute(key);
  return renderer.renderRegion(region,service);
};
const section = html => html.split('<section class="local-guide"')[1].split('</section>')[0];
const guide = key => section(render(key));
const tag = (html,pattern) => html.match(pattern)[1];

test('Every town has a source or a registered group, with valid and non-circular local links',()=>{
  for (const r of regions.filter(r=>r.kind==='town')) {
    const a = addressFor(r,[]);
    assert.ok(a?.summary,r.key);
    if (a.kind==='group') assert.deepEqual(a.targets.map(t=>t.key),r.overviewOf);
    if (a.kind==='village') assert.ok(a.names.length && a.names.every(n=>/리(?:\(\p{Script=Han}+\))?$/u.test(n)),r.key);
    for(const t of a.targets||[]) {
      if (!t) continue; // A place can be in the official directory without a page of its own.
      assert.ok(index.has(t.key) && r.province===t.province && t.key!==r.key,r.key);
      if (a.kind==='dong') assert.equal(t.city,r.city);
    }
  }
});

test('Official names and site spellings are matched inside their districts',()=>{
  const t=guide('seoul/동대문구/전농동');
  assert.match(t,/전농제1동·전농제2동/);
  assert.ok(decodeURIComponent(t).includes('/regions/seoul/동대문구/전농1동'));
  assert.match(guide('seoul/서대문구/홍제1동'),/법정동 이름은 홍제동/);
  assert.match(guide('busan/연제구/거제1동'),/법정동 이름은 거제동/);
  assert.match(guide('jeonbuk/장수군/산서면'),/건지리.*동화리.*마하리/);
  assert.match(guide('chungbuk/청주시-상당구/미원면'),/기암리\(基岩\)·기암리\(岐岩\)/);
  assert.match(guide('gyeongnam/김해시/장유1동'),/내덕동·무계동·부곡동/);
  assert.match(guide('incheon/계양구/작전서운동'),/서운동·작전동/);
  assert.match(guide('seoul/강북구/수유동'),/수유1동·수유2동·수유3동/);
  assert.doesNotMatch(guide('seoul/강북구/수유동'),/우이동 현장|case-005|guide-story/);
});

test('Sejong address and visit routes have different purposes and retain their own URLs',()=>{
  const names=['sejong/세종시/고운동','sejong/(직할)/고운동'];
  const pages=names.map(render);
  assert.notEqual(tag(pages[0],/<title>(.*?)<\/title>/),tag(pages[1],/<title>(.*?)<\/title>/));
  assert.match(section(pages[0]),/방문 위치 안내/);
  assert.match(section(pages[1]),/주소 확인/);
  assert.doesNotMatch(section(pages[1]),/같은 이름/);
  for(const [i,html] of pages.entries()) assert.ok(decodeURIComponent(tag(html,/rel="canonical" href="([^"]*)"/)).endsWith(names[i]));
});

test('Evidence in an introduction must match the location and the requested service',()=>{
  assert.match(guide('daegu/달서구'),/이곡동.*상인동/);
  assert.match(guide('gyeonggi/화성시-동탄구/목동'),/case-134/);
  assert.match(guide('seoul/양천구/목동'),/case-022/);
  assert.doesNotMatch(guide('seoul/양천구/목동'),/case-134/);
  assert.match(guide('seoul/강서구/화곡동'),/224521252599/);
  assert.doesNotMatch(guide('seoul/강서구/화곡1동'),/224521252599/);
  const thaw=render('jeonnam-gwangju/나주시/thaw');
  assert.match(section(thaw),/냉수와 온수/);
  assert.doesNotMatch(section(thaw),/case-156|고압세척|오수관 역류/);
  assert.match(thaw,/나주시 다른 서비스 작업사진/);
  const noJob = guide('seoul/강북구/번1동');
  assert.match(noJob,/class="consult-guide"/);
  assert.doesNotMatch(noJob,/guide-story|작업했습니다/);
});

test('Search descriptions agree with the service data and photo evidence appears before the gallery',()=>{
  for(const key of ['daegu','seoul/강북구/drain','jeonnam-gwangju/나주시/thaw','seoul/강북구/번동','busan/남구/대연']){
    const html = render(key);
    const desc=tag(html,/<meta name="description" content="([^"]*)"/);
    assert.equal(desc,tag(html,/<meta property="og:description" content="([^"]*)"/));
    const schema=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m=>JSON.parse(m[1]));
    assert.equal(desc,schema.find(v=>v['@type']==='Service').description);
    assert.ok(html.indexOf('<section class="local-guide"') < html.indexOf('<section class="section area-cases">'));
  }
});
