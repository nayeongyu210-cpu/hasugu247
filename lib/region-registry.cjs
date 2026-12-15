'use strict';
const base = require('./region-data.cjs');
const data = {...base, regions:base.regions.map(r=>({...r,aliases:[...r.aliases]})), lookup:{...base.lookup}};
require('./dong-overviews.cjs')(data);
const aliases = require('./area-aliases.cjs').buildIndex(data.regions);
const byKey = new Map(data.regions.map(r=>[r.key,r]));
for (const record of aliases.records) {
  const parent = byKey.get(record.parentKey);
  const anchor = record.officialKeys.map(key=>byKey.get(key)).find(Boolean);
  for (const name of record.names) {
    const key = parent.key + '/' + name;
    if (byKey.has(key)) continue;
    const region = {
      key, province:parent.province, shortProvince:parent.shortProvince,
      city:parent.kind==='city'?parent.city:(anchor?.city || ''),
      name, kind:'life', aliases:[...new Set([name,...record.names,...record.anchors])],
      parentKey:parent.key, officialKeys:record.officialKeys
    };
    data.regions.push(region);
    byKey.set(key,region);
    data.lookup[[region.province,region.city,name].join('|')] = key;
  }
}
module.exports = data;
