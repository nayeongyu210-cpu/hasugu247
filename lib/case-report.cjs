'use strict';

// The existing records share nine descriptions after the address or landmark.
// Require the recorded description as well as the symptom. Never infer what
// happened from a service category or a nearby building's name.
const reports = new Map([
  ['싱크대 기름 슬러지 역류', {
    note: '가정집 싱크대 하부 역류 현장을 배관 내시경으로 진단하고 플렉스 샤프트로 굳은 기름때를 완벽히 분쇄 세척했습니다.',
    building: '가정집',
    place: '주방 싱크대 하부',
    cause: '배수관 안에 기름때가 굳어 싱크대 아래로 물이 역류했습니다.',
    process: '내시경으로 배수관 안을 살핀 뒤 플렉스 샤프트로 굳은 기름때를 잘게 부수고 씻어냈습니다.',
    prevention: '팬에 남은 기름은 따로 모으고, 그릇에 묻은 기름은 설거지 전에 종이로 닦아 주세요.'
  }],
  ['세면대 배수 불량·트랩 막힘', {
    note: '현장 세면대 물 안 빠짐 및 악취 증상을 팝업·트랩 분해 청소와 배수관 통수 작업으로 깔끔하게 해결했습니다.',
    place: '세면대 마개와 하부 트랩',
    cause: '세면대 아래 트랩이 막혀 물이 잘 빠지지 않고 냄새가 났습니다.',
    process: '마개와 트랩을 분리해 청소하고 배수관을 뚫어 물이 다시 흐르도록 했습니다.',
    prevention: '마개 주변에 걸린 머리카락은 물로 흘려보내지 말고 건져 내세요. 물 빠짐이 다시 느려지면 트랩을 점검해 주세요.'
  }],
  ['배관 미세 누수·천장 물샘', {
    note: '현장 미세 누수 및 수도요금 급증 원인을 공압·열화상·청음 장비로 정확히 특정해 최소 굴착으로 깔끔히 보수했습니다.',
    place: '누수가 발생한 배관',
    cause: '배관에서 물이 조금씩 새고 있었습니다. 천장 물샘과 수도요금 증가가 함께 나타났습니다.',
    process: '공압 검사와 열화상 촬영, 청음으로 물이 새는 곳을 찾고 보수에 필요한 부분만 열어 수리했습니다.',
    prevention: '수리 뒤에는 기존 물 자국의 가장자리를 사진으로 남겨 두세요. 젖은 범위가 넓어지거나 수도 사용량이 다시 늘면 재점검을 받으세요.'
  }],
  ['변기 이물질 막힘·역류', {
    note: '변기 수위 상승 및 역류 현장을 점검해 내부 걸린 이물질을 배관 손상 없이 안전하게 회수·통수 완료했습니다.',
    place: '변기 내부',
    cause: '변기 안에 이물질이 걸려 물을 내리면 수위가 올라가고 역류했습니다.',
    process: '변기 안에 걸린 이물질을 꺼내고 물이 내려가는 통로를 확보했습니다.',
    prevention: '변기 위에 작은 물건을 올려두지 마세요. 물건이 빠졌다면 물을 더 내리지 말고 어떤 물건인지 알려 주세요.'
  }],
  ['세탁실·베란다 배수구 역류', {
    note: '세탁기 탈수 시 베란다 배수구 넘침 증상을 점검해 가지관 슬러지를 제거하고 배수 테스트까지 완료했습니다.',
    place: '베란다 세탁기 배수구',
    cause: '배수구와 본관을 잇는 가지관에 찌꺼기가 쌓여 세탁기 탈수 때 물이 넘쳤습니다.',
    process: '가지관에 쌓인 찌꺼기를 제거한 뒤 물을 흘려 배수 상태를 확인했습니다.',
    prevention: '세탁기 필터와 배수구 덮개에 쌓인 보풀을 자주 걷어 내세요. 탈수 때 배수구 수위가 오르면 세탁기를 멈추고 배수관을 점검하세요.'
  }],
  ['외부 맨홀·공용 오수관 역류', {
    note: '건물 1층 역류 원인이던 외부 맨홀 및 횡주관 기름 덩어리를 고압세척으로 말끔히 밀어내 재발을 막았습니다.',
    place: '외부 맨홀과 공용 오수관',
    cause: '외부 맨홀과 가로로 연결된 오수관에 기름 덩어리가 쌓여 건물 1층에서 오수가 역류했습니다.',
    process: '외부 맨홀과 오수관에 쌓인 기름 덩어리를 고압 물줄기로 밀어냈습니다.',
    prevention: '같은 배관을 쓰는 세대와 점포에 폐유를 따로 모으도록 안내해 주세요. 여러 곳의 물 빠짐이 동시에 느려지면 관리 담당자에게 공용관 점검을 요청하세요.'
  }],
  ['화장실·욕실 하수구 역류', {
    note: '욕실 바닥 물고임 및 악취 원인을 내시경으로 확인해 배관 속 머리카락·석회 이물질을 깔끔하게 제거했습니다.',
    place: '욕실 바닥 배수구',
    cause: '배관에 머리카락과 석회 찌꺼기가 걸려 욕실 바닥에 물이 고이고 냄새가 났습니다.',
    process: '내시경으로 막힌 곳을 확인한 뒤 배관 안의 머리카락과 석회 찌꺼기를 제거했습니다.',
    prevention: '샤워 후에는 거름망에 걸린 머리카락을 걷어 내고, 덮개 안쪽에 찌꺼기가 굳기 전에 닦아 주세요.'
  }],
  ['식당·상가 주방 하수구 막힘', {
    note: '상가 주방 바닥 트렌치와 그리스트랩 배관에 쌓인 기름 슬러지를 초고압 세척 장비로 메인관 끝까지 뚫어드렸습니다.',
    building: '상가',
    place: '주방 바닥 배수로와 그리스트랩',
    cause: '바닥 배수로와 기름을 걸러 내는 그리스트랩 배관에 기름 찌꺼기가 쌓여 물길이 막혔습니다.',
    process: '주방 배수로와 그리스트랩에서 본관 끝까지 고압으로 세척해 기름 찌꺼기를 제거했습니다.',
    prevention: '영업을 마칠 때 배수로 거름망을 비우고 그리스트랩에 뜬 기름과 바닥에 가라앉은 찌꺼기를 따로 수거해 주세요.'
  }],
  ['수도·보일러 배관 동파 결빙', {
    note: '현장 한파로 얼어붙은 수도·보일러 배관을 배관 손상 없는 전문 해빙 장비로 안전하게 녹이고 누수 점검까지 마쳤습니다.',
    place: '수도·보일러 배관',
    cause: '한파로 수도와 보일러 배관이 얼었습니다.',
    process: '전용 해빙 장비로 얼어붙은 구간을 녹인 뒤 배관에서 물이 새는지 점검했습니다.',
    prevention: '추위가 오기 전에 외기에 노출된 수도관의 보온재가 벗겨지거나 젖은 곳이 있는지 살피고 손상된 부분을 보강해 주세요.'
  }]
]);

const text = value => typeof value === 'string' ? value.trim() : '';

module.exports = function caseReport(c) {
  const recorded = reports.get(c.symptom);
  const summary = text(c.summary);
  const note = summary.includes('인근 ') ? summary.split('인근 ').pop()
    : c.location && summary.startsWith(c.location + ' ') ? summary.slice(c.location.length + 1) : summary;
  const report = recorded && recorded.note === note ? recorded : {};

  // New records may supply these fields directly. durationMinutes is actual
  // elapsed time and paidAmount is the final payment in KRW, never a quote.
  const { durationMinutes, paidAmount } = c;
  return {
    building: text(c.building) || report.building || '',
    place: text(c.place) || report.place || '',
    cause: text(c.cause) || report.cause || '',
    process: text(c.process) || report.process || '',
    prevention: text(c.prevention) || report.prevention || '',
    duration: Number.isSafeInteger(durationMinutes) && durationMinutes > 0 ? durationMinutes + '분' : '',
    payment: Number.isSafeInteger(paidAmount) && paidAmount >= 0 ? paidAmount.toLocaleString('ko-KR') + '원' : ''
  };
};
