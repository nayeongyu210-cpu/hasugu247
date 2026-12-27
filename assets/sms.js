(() => {
  const box = document.querySelector('#sms-consult');
  if (!box || !box.showModal) return;
  const form = box.querySelector('form');
  const preview = box.querySelector('textarea');
  const send = box.querySelector('.sms-send');
  const status = box.querySelector('[role=status]');
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const base = send.getAttribute('href') + (ios ? '&body=' : '?body=');
  function compose() {
    const data = new FormData(form);
    const msg = ['안녕하세요. 하수구해결대 상담 부탁드립니다.'];
    for (const [key,label] of [['area','지역'],['problem','문의'],['symptom','증상'],['building','건물'],['floor','층수'],['when','방문 희망'],['memo','추가 사항']]) {
      const value = data.get(key)?.trim();
      if (value) msg.push(label + ' : ' + value);
    }
    msg.push('예상 비용과 방문 가능 시간을 알려주세요.');
    preview.value = msg.join('\n');
    send.href = base + encodeURIComponent(preview.value);
    status.textContent = '';
  }
  form.addEventListener('input',compose);
  form.addEventListener('change',compose);
  document.querySelectorAll('[data-open-sms]').forEach(link => {
    link.addEventListener('click',e => {
      e.preventDefault();
      compose();
      box.showModal();
      box.scrollTop = 0;
    });
  });
  box.querySelector('.sms-close').onclick = () => box.close();
  box.querySelector('.sms-copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(preview.value);
      status.textContent = '복사했어요. 문자 앱에 붙여 넣어 주세요.';
    } catch {
      preview.focus();
      preview.select();
      status.textContent = '선택한 내용을 복사해 주세요.';
    }
  };
  compose();
})();
