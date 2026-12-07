const deadlineAd = document.getElementById('ddl-ad');
deadlineAd.addEventListener('cancel', event => event.preventDefault());

function showBattleAd() {
  const image = document.getElementById('ddl-ad-image');
  const countdown = document.getElementById('ddl-ad-countdown');
  const status = document.getElementById('ddl-ad-status');
  countdown.textContent = '10';
  status.textContent = '图片加载完成后开始计时。';
  deadlineAd.showModal();

  return new Promise(resolve => {
    let remaining = 10000;
    let visibleSince = null;
    let timer;
    let firstFrame;
    let settled = false;
    const loadingTimeout = setTimeout(() => finish(false), 12000);

    function finish(watched) {
      if (settled) return;
      settled = true;
      clearTimeout(loadingTimeout);
      clearTimeout(timer);
      cancelAnimationFrame(firstFrame);
      document.removeEventListener('visibilitychange', tick);
      deadlineAd.removeEventListener('close', interrupted);
      if (deadlineAd.open) deadlineAd.close();
      resolve(watched);
    }

    function interrupted() {
      finish(false);
    }

    function tick() {
      clearTimeout(timer);
      const now = performance.now();
      if (visibleSince !== null) remaining -= now - visibleSince;
      visibleSince = null;
      if (!deadlineAd.open) return finish(false);
      if (remaining <= 0) return finish(true);

      const seconds = Math.ceil(remaining / 1000);
      if (countdown.textContent !== String(seconds)) countdown.textContent = String(seconds);
      if (document.hidden) return;
      visibleSince = now;
      timer = setTimeout(tick, remaining - (seconds - 1) * 1000);
    }

    deadlineAd.addEventListener('close', interrupted);
    image.decode().then(() => {
      if (settled) return;
      clearTimeout(loadingTimeout);
      status.textContent = '';
      firstFrame = requestAnimationFrame(() => {
        document.addEventListener('visibilitychange', tick);
        tick();
      });
    }, interrupted);
  });
}
