'use strict';
const { districts, date } = require('./address-names.json');
const source = 'https://www.data.go.kr/data/15095148/fileData.do';
const unique = list => [...new Set(list)];
const compact = s => s.replace(/[,·.\s]/g,'');
const plain = s => compact(s).replace(/제(?=\d)/,'');
const sample = (names, limit = 3) => names.slice(0,limit).join('·') + (names.length>limit?' 등':'');
const byName = new Map();
for (const [key,[offices,villages]] of Object.entries(districts)) {
  const admin = new Map();
  const legal = new Map();
  for (const [office,areas] of Object.entries(offices)) {
    // Only shorten the official form. 홍제제1동 is written 홍제1동 on the site.
    admin.set(compact(office),office);
    admin.set(plain(office),office);
    for (const area of areas) {
      if (!legal.has(area)) legal.set(area,[]);
      legal.get(area).push(office);
    }
  }
  byName.set(key,{offices,villages,legal,admin});
}

function createAddressGuide(regions,aliases) {
  const allCities = [...regions.values()].filter(r=>r.kind==='city');
  const townKeys = new Map();
  const sameName = new Map();
  const cityOf = region => region.key.split('/').slice(0,2).join('/');
  for (const r of regions.values()) {
    if (r.kind !== 'town') continue;
    townKeys.set(cityOf(r)+'/'+compact(r.name),r);
    if (!sameName.has(r.name)) sameName.set(r.name,[]);
    sameName.get(r.name).push(r);
  }
  function town(region) {
    const city = cityOf(region);
    const db = byName.get(city === 'sejong/(직할)'?'sejong/세종시':city);
    const name = region.name;
    const route = s => townKeys.get(city+'/'+compact(s)) || townKeys.get(city+'/'+plain(s));
    const village = db?.villages[name];
    if (village) {
      const homonyms = village.filter(s=>s.includes('('));
      return {
        kind:'village', title:name+' 지번 주소 확인', names:village,
        summary:homonyms.length>1
          ? name+'에는 '+homonyms.join('·')+'처럼 한글 이름이 같은 리가 있습니다. 도로명과 건물번호로 출동지를 알려주세요.'
          : name+'의 법정리는 '+sample(village)+'입니다. 지번 주소로 방문을 요청하실 때는 리 이름과 번지를 알려주세요.',
        hint:homonyms.length?'':'도로명주소를 쓰실 때는 건물번호와 진입할 수 있는 입구를 함께 알려주세요.'
      };
    }
    const office = db?.admin.get(compact(name));
    const places = db?.offices[office] || [];
    const offices = db?.legal.get(name) || [];
    const related = unique([...places,...offices]).filter(s=>s!==name && route(s)?.key!==region.key);
    if (offices.length || places.length) {
      const text = [];
      if (places.length && (places.length>1 || places[0]!==name)) {
        text.push(places.length===1
          ? name+'의 법정동 이름은 '+places[0]+'입니다.'
          : '행정동 '+name+'에 해당하는 법정동은 '+sample(places)+'입니다. 지번 주소에 적힌 동 이름을 함께 알려주세요.');
      }
      if (offices.length && (offices.length>1 || offices[0]!==office)) {
        if (offices.length>1) {
          text.push('법정동 '+name+'에 해당하는 행정동은 '+sample(offices)+'입니다. 같은 동 이름이라도 건물 위치에 따라 행정동이 달라집니다.');
        } else {
          const officeName = offices[0];
          const shared = db.offices[officeName].filter(s=>s!==name);
          text.push(officeName.endsWith('출장소') ? name+'의 담당 행정기관은 '+officeName+'입니다.'
            : shared.length ? officeName+' 관할에는 '+name+' 외에 '+sample(shared)+'도 있습니다. 방문할 곳의 지번에 적힌 법정동을 함께 알려주세요.'
            : name+'의 행정동은 '+officeName+'입니다. 주소를 알려주실 때는 도로명과 건물번호를 함께 적어주세요.');
        }
      }
      if (!text.length) {
        const cityName = region.city==='(직할)'?'세종시':region.city;
        const others = (sameName.get(name)||[]).filter(r=>r.city!==cityName && r.city!=='(직할)' && r.province===region.province);
        text.push(others.length ? sample(unique([cityName,...others.map(r=>r.city)]))+'에 같은 이름의 '+name+'이 있어요. 출동지는 ‘'+cityName+' '+name+'’까지 구분해 주세요.'
          : cityName+' '+name+'은 행정동과 법정동 이름이 같습니다. 건물 이름이 비슷하면 도로명과 건물번호로 출동지를 구분해 주세요.');
      }
      return {
        kind:'dong',title:name+' 주소 확인',summary:text.join(' '),
        hint: places.length===1 && !offices.length?'도로명주소를 이용하실 때는 건물번호까지 알려주세요.':'',
        names:related, targets:related.map(route)
      };
    }
    const members = (region.overviewOf || []).map(k=>regions.get(k)).filter(Boolean);
    if (!members.length) return;
    return {
      kind:'group',title:name+' 세부 지역',names:members.map(r=>r.name),targets:members,
      summary:'여기서는 '+sample(members.map(r=>r.name))+' 출동 안내를 함께 볼 수 있습니다.',
      hint:'동 번호가 헷갈리면 도로명과 건물번호를 알려주세요.'
    };
  }

  function living(region) {
    const keys = region.officialKeys || aliases.forRegion(region).flatMap(v=>v.officialKeys);
    const candidates = keys.map(k=>regions.get(k)).filter(r=>r?.kind==='town');
    // Site nicknames are a navigation aid, not evidence of a legal boundary.
    const rows = [...new Map(candidates.map(r=>[r.name,r])).values()];
    const title = region.name + ' 주변 주소 찾기';
    const prompt = /역$|터미널$|사거리$|네거리$/.test(region.name)
      ? '출구나 정류장에서 어느 방향인지, 건물명과 매장 층수를 함께 알려주세요.'
      : /단지$|산단$|공단$/.test(region.name)
        ? '차량이 들어갈 수 있는 출입구와 건물 번호를 알려주시면 방문 위치를 확인하기 쉽습니다.'
        : '단지나 상가 이름과 함께 도로명, 건물번호, 출입구 위치를 알려주세요.';
    return {kind:'life',title,names:rows.map(r=>r.name),targets:rows,
      summary:rows.length ? region.name+' 주변에서 주소를 찾으실 때는 '+sample(rows.map(r=>r.name))+' 안내도 확인해 보세요.' : region.name+' 주변은 도로명주소로 방문할 건물을 확인합니다.',
      hint:prompt};
  }

  function wider(region,near) {
    let options = near.filter(v=>v.kind!=='life' && v.name!=='(직할)');
    if (region.kind==='city') {
      const districts = allCities.filter(r=>r.key.startsWith(region.key+'-'));
      if (districts.length) options = districts;
    }
    const towns = options.filter(r=>/[읍면]$/.test(r.name));
    const others = options.filter(r=>!towns.includes(r));
    const examples = unique([others[0],towns[0],others[1],towns[1],others[2]].filter(Boolean)).slice(0,3);
    const names = examples.map(r=>r.name);
    return {kind:'district',title:'출동 주소 확인',names,targets:examples,
      summary:names.length ? names.join('·')+' 등에서 방문을 요청하실 때는 도로명과 건물번호를 함께 알려주세요.' : '출동할 곳의 도로명과 건물번호를 확인해 주세요.',
      hint:towns.length?'읍·면의 지번 주소에는 리 이름과 번지도 필요합니다.':''};
  }
  return (region,near) => {
    if (region.key==='sejong') {
      const rows = [...regions.values()].filter(r=>r.kind==='life' && r.key.startsWith('sejong/') && /생활권$/.test(r.name));
      return {kind:'life',title:'세종시 생활권별 안내',names:rows.map(r=>r.name),targets:rows,
        summary:'세종시 생활권으로 출동지역을 찾으실 때는 단지명과 아파트 동 번호를 함께 알려주세요.'};
    }
    // The legacy (직할) URLs expose the legal address directory. The parallel
    // 세종시 routes let a visitor start with their building and symptom.
    if (region.key.startsWith('sejong/세종시/') && regions.has('sejong/(직할)/'+region.name)) {
      const k = region.name;
      const places = [regions.get('sejong/(직할)/'+k), ...aliases.terms(region)
        .map(n=>regions.get('sejong/'+n)).filter(r=>r?.kind==='life')];
      return {kind:'intake',title:k+' 방문 위치 안내',targets:places,
        names:[k+' 지번 주소 확인',...places.slice(1).map(r=>r.name)],
        summary:/[읍면]$/.test(k)
          ? '세종시 '+k+'에서 건물 입구가 큰길과 떨어져 있다면 차량이 들어갈 방향과 대문 위치를 알려주세요.'
          : '세종시 '+k+'에서 같은 단지 안에 상가와 주거동이 함께 있다면 방문할 건물과 출입구를 구분해 주세요.'};
    }
    if (region.kind==='town') return town(region);
    if (region.kind==='life') return living(region);
    return wider(region,near);
  };
}
module.exports = {createAddressGuide,date,source};
