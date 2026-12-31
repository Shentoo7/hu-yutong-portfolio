(() => {
  const root = document.documentElement;
  const scriptRoot = new URL('.', document.currentScript.src);
  const storageKey = 'portfolio-welcome-seen';
  try {
    if (sessionStorage.getItem(storageKey) === 'true') return;
  } catch {}
  const started = performance.now();
  const minimumDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 200 : 900;
  let loader;
  let dismissed = false;
  root.classList.add('is-loading');
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    root.classList.remove('is-loading');
    clearTimeout(fallback);
    try { sessionStorage.setItem(storageKey, 'true'); } catch {}
    if (loader) {
      loader.classList.add('is-leaving');
      setTimeout(() => loader.remove(), 300);
    }
  };
  const ready = () => setTimeout(dismiss, Math.max(0, minimumDuration - (performance.now() - started)));
  const fallback = setTimeout(dismiss, 4500);
  const mount = () => {
    if (dismissed) return;
    loader = document.createElement('div');
    loader.className = 'page-loader';
    loader.setAttribute('aria-label', '作品集加载中');
    loader.innerHTML = '<div class="loader-content"><img class="loader-rabbit" alt="" width="260" height="260"><p class="loader-title" role="status">抱着作品，正在赶来～</p><p class="loader-subtitle">马上就好，先眨一下眼睛吧</p><div class="loader-dots" aria-hidden="true"><i></i><i></i><i></i></div><button class="loader-skip" type="button">先进去看看 →</button></div>';
    const rabbit = loader.querySelector('img');
    rabbit.src = new URL('assets/rabbits/loading.png', scriptRoot).href;
    rabbit.addEventListener('error', () => { rabbit.hidden = true; }, { once: true });
    loader.querySelector('button').addEventListener('click', dismiss);
    document.body.append(loader);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
  if (document.readyState === 'complete') ready();
  else window.addEventListener('load', ready, { once: true });
  window.addEventListener('pagehide', dismiss, { once: true });
})();
