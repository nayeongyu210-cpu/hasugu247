'use strict';
module.exports=function addDongOverviews(data){
 const byKey=new Map(data.regions.map(r=>[r.key,r])),groups=new Map();
 for(const r of data.regions){
  if(r.kind!=='town')continue;
  const match=r.name.match(/^([가-힣]+)\d+(?:[·.,]\d+)*동$/);
  if(!match||match[1].endsWith('로')||match[1].endsWith('동')||match[1].endsWith('제'))continue;
  const name=match[1]+'동',key=r.key.slice(0,r.key.lastIndexOf('/')+1)+name;
  if(!groups.has(key))groups.set(key,{source:r,name,members:[]});
  groups.get(key).members.push(r);
 }
 for(const [key,{source,name,members}] of groups){
  if(members.length<2||byKey.has(key))continue;
  const region={...source,key,name,aliases:[...new Set([source.city,source.city.replace(/시(?=\s)/g,''),name])],overviewOf:members.map(r=>r.key)};
  data.regions.push(region);byKey.set(key,region);
  for(const province of [source.province,source.shortProvince])for(const city of [source.city,source.city.replace(/시(?=\s)/g,'')])data.lookup[[province,city,name].join('|')]=key;
 }
}
;
