'use strict';
// Source: 행정안전부 주민등록업무 행정기관 및 관할구역
// https://www.data.go.kr/data/15095148/fileData.do
// Current input: data/v1 in https://github.com/now-start/kr-admin-codes/tree/7480816944e91e4881790f6917f70bda9faa6bfb
// node scripts/build-addresses.cjs /path/to/data/v1
// This is an offline build. No external requests during rendering.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dir = process.argv[2];
const lines = name => fs.readFileSync(path.join(dir,name + '.tsv'), 'utf8');
const fields = text => text.trimEnd().split('\n').slice(1).map(s=>s.split('\t'));
const meta = Object.fromEntries(fields(lines('meta')));
const date = meta.data_date;
if (!/^\d{4}-\d\d-\d\d$/.test(date)) throw Error('Missing effective date');
function current(name) {
  const raw = lines(name);
  if (crypto.createHash('sha256').update(raw).digest('hex') !== meta['sha256.' + name + '.tsv']) throw Error(name);
  return raw.replace(/\n$/, '').split('\n').slice(1).map(s=>s.split('\t'))
    .filter(row => row.at(-2) <= date && (!row.at(-1) || date < row.at(-1)));
}
const cities = new Map(require('../lib/region-registry.cjs').regions.filter(r=>r.kind==='city')
  .map(r=>[[r.province,r.city].join('|'),r.key]));
const legal = new Map(current('legal-dong').filter(row=>row[3]).map(row=>[row[0],row]));
const admin = new Map(current('admin-dong').filter(row=>row[3]).map(row=>[row[0],row]));
const districts = {};
for (const [a,b] of current('admin-legal-link')) {
  const office = admin.get(a), area = legal.get(b);
  if (!office || !area) continue;
  const [,province,city,dong] = office;
  const key = province === '세종특별자치시' ? 'sejong/세종시' : cities.get([province,city].join('|'));
  if (!key || province!==area[1] || city!==area[2]) continue;
  const [, , ,town,ri] = area;
  const directory = districts[key] ||= {dong:{}, ri:{}};
  if (ri) (directory.ri[town] ||= new Set()).add(ri);
  if (!/[읍면]$/.test(town) && !ri) (directory.dong[dong] ||= new Set()).add(town);
}
const sorted = obj => Object.fromEntries(Object.keys(obj).sort().map(k=>[k,[...obj[k]].sort()]));
const rows = Object.keys(districts).sort().map(k=>JSON.stringify(k)+':'+JSON.stringify([sorted(districts[k].dong),sorted(districts[k].ri)]));
fs.writeFileSync(path.join(__dirname,'../lib/address-names.json'), '{"date":"'+date+'","districts":{\n'+rows.join(',\n')+'\n}}\n');
