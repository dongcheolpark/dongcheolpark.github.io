const targets = [...document.querySelectorAll('[data-island][data-island-src]')];

async function hydrate(element) {
  if (element.dataset.islandState === 'loading' || element.dataset.islandState === 'ready') {
    return;
  }
  const src = element.dataset.islandSrc;
  if (!src) return;

  element.dataset.islandState = 'loading';
  try {
    const mod = await import(src);
    if (typeof mod.mount === 'function') {
      mod.mount(element);
      element.dataset.islandState = 'ready';
    }
  } catch (error) {
    element.dataset.islandState = 'error';
    element.innerHTML =
      '<p class="demo">인터랙티브 데모를 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.</p>';
    console.error('[island-loader]', src, error);
  }
}

if (targets.length > 0) {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.unobserve(entry.target);
            hydrate(entry.target);
          }
        }
      },
      { rootMargin: '240px 0px' }
    );
    for (const target of targets) {
      observer.observe(target);
    }
  } else {
    for (const target of targets) {
      hydrate(target);
    }
  }
}
