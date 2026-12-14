(() => {
  const mobile = matchMedia('(max-width:780px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  document.querySelectorAll('.case-rail').forEach(rail => {
    const count = rail.children.length;
    if (count < 2) return;
    const controls = document.createElement('div');
    controls.className = 'case-controls';
    controls.innerHTML = '<button type="button" aria-label="이전 작업사진">←</button><span></span><button type="button" aria-label="다음 작업사진">→</button><button type="button"></button>';
    rail.after(controls);
    const [prev, next, toggle] = controls.querySelectorAll('button');
    const label = controls.querySelector('span');
    let timer, visible = false, touching = false, paused = reduced.matches;
    const step = () => rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    const index = () => Math.max(0, Math.min(count - 1, Math.round(rail.scrollLeft / step()) || 0));
    function schedule() {
      clearTimeout(timer);
      if (mobile.matches && visible && !document.hidden && !paused && !touching)
        timer = setTimeout(() => move(1), 3200);
    }
    function move(delta) {
      const to = (index() + delta + count) % count;
      rail.scrollTo({left:to * step(), behavior:reduced.matches || Math.abs(to-index()) > 1 ? 'instant' : 'smooth'});
      schedule();
    }
    function refresh() {
      label.textContent = (index()+1) + ' / ' + count;
      schedule();
    }
    function pause(value) {
      paused = value;
      toggle.textContent = paused ? '▶' : 'Ⅱ';
      toggle.setAttribute('aria-label', paused ? '자동 재생' : '자동 재생 일시정지');
      schedule();
    }
    prev.onclick = () => move(-1);
    next.onclick = () => move(1);
    toggle.onclick = () => pause(!paused);
    rail.addEventListener('scroll', refresh, {passive:true});
    rail.addEventListener('touchstart', () => { touching = true; schedule(); }, {passive:true});
    for (const name of ['touchend','touchcancel'])
      rail.addEventListener(name, () => { touching = false; schedule(); }, {passive:true});
    rail.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) pause(true); });
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', () => pause(reduced.matches));
    window.addEventListener('resize', refresh);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.35;
      schedule();
    }, {threshold:0.35}).observe(rail);
    pause(paused);
    refresh();
  });
})();
