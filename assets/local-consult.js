(() => {
  'use strict';
  const root = document.querySelector('.consult-guide');
  if (!root) return;
  const select = root.querySelector('select');
  const answer = root.querySelector('.consult-answer');
  // The note stays on the device. Copying it never opens or sends a message.
  const questions = {
    toilet:'변기 수위가 어떻게 달라졌나요? 빠진 물건이 있다면 종류와 크기도 적어주세요.',
    sink:'싱크볼에 물이 고이나요? 하부장 안으로 물이 새나요? 식기세척기를 사용할 때도 같은지 알려주세요.',
    basin:'물이 천천히 빠지나요? 아래쪽 연결부도 젖었나요? 마개가 열리는지도 알려주세요.',
    drain:'처음 넘친 곳은 어디인가요? 세탁기나 샤워기를 사용할 때 다른 배수구에서도 물이 올라왔나요?',
    jetting:'주방 안과 건물 밖 중 어디가 넘치나요? 장비 차량의 진입 가능 여부와 작업 가능한 시간을 알려주세요.',
    leak:'처음 젖은 곳과 시간은 언제인가요? 물을 쓸 때마다 달라지는 점이나 아래층 상황도 알려주세요.',
    thaw:'냉수와 온수 중 어느 쪽이 끊겼나요? 주방과 욕실 모두 같은지, 마지막으로 물이 나온 시각은 언제인지 알려주세요.'
  };
  function show() {
    answer.replaceChildren();
    if (!Object.hasOwn(questions,select.value)) return;
    const tip = document.createElement('p');
    tip.textContent = questions[select.value];
    const note = document.createElement('textarea');
    note.setAttribute('aria-label','수정 가능한 상담 문구');
    note.rows = 4;
    note.value = root.dataset.location+' '+select.selectedOptions[0].textContent+' 문의드립니다.\n건물 종류와 층수 [  ]\n처음 불편했던 시점과 증상 [  ]\n방문 가능 시간과 예상 비용을 알려주세요.';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = '상담 문구 복사';
    const status = document.createElement('span');
    status.setAttribute('role','status');
    copy.addEventListener('click',async()=>{
      try {
        await navigator.clipboard.writeText(note.value);
        status.textContent = '복사했어요. 상담창에 붙여 넣어 주세요.';
      } catch {
        note.focus();
        note.select();
        status.textContent = '선택한 문구를 직접 복사해 주세요.';
      }
    });
    note.addEventListener('input',()=>{status.textContent = '';});
    answer.append(tip,note,copy,status);
  }
  select.addEventListener('change',show);
  root.hidden = false;
  show();
})();
