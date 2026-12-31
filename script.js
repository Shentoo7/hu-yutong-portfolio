const portfolioRoot = new URL('.', document.currentScript.src);
document.querySelectorAll('figure figcaption a, .scroll-hint a').forEach((imageLink) => {
  const imageUrl = new URL(imageLink.href);
  if (!/\.(?:png|jpe?g|webp)$/i.test(imageUrl.pathname)) return;
  const figure = imageLink.closest('figure');
  const image = figure?.querySelector('img');
  if (image && !image.closest('a')) {
    const imageAnchor = document.createElement('a');
    imageAnchor.href = imageLink.href;
    imageAnchor.target = '_blank';
    imageAnchor.rel = 'noopener';
    imageAnchor.setAttribute('aria-label', image.alt || '打开图片');
    image.replaceWith(imageAnchor);
    imageAnchor.append(image);
  }
  imageLink.remove();
});
const previewableImage = /\.(?:png|jpe?g|webp|gif|avif|svg)$/i;
document.querySelectorAll('main figure img, main .scroll-preview img').forEach((image) => {
  if (image.closest('a, button')) return;
  const link = document.createElement('a');
  link.href = image.currentSrc || image.src;
  link.target = '_blank';
  link.rel = 'noopener';
  link.setAttribute('aria-label', image.alt || '查看大图');
  image.replaceWith(link);
  link.append(image);
});
document.querySelectorAll('main a[href]').forEach((link) => {
  const url = new URL(link.href);
  if (!previewableImage.test(url.pathname)) return;
  link.classList.add('image-preview-link');
  link.setAttribute('aria-haspopup', 'dialog');
});
const imageViewer = document.createElement('dialog');
imageViewer.className = 'image-viewer';
imageViewer.setAttribute('aria-label', '图片查看器');
imageViewer.innerHTML = '<div class="image-viewer-toolbar"><span class="image-viewer-caption"></span><div><button type="button" class="image-viewer-zoom" aria-pressed="false">原尺寸</button><a class="image-viewer-original" target="_blank" rel="noopener">打开原图 ↗</a><button type="button" class="image-viewer-close" aria-label="关闭图片">关闭 ×</button></div></div><div class="image-viewer-stage"><img alt="" decoding="async"></div><p class="image-viewer-hint">点击图片外的空白处，或按 Esc 关闭</p>';
document.body.append(imageViewer);
const viewerImage = imageViewer.querySelector('img');
const viewerStage = imageViewer.querySelector('.image-viewer-stage');
const viewerCaption = imageViewer.querySelector('.image-viewer-caption');
const viewerZoom = imageViewer.querySelector('.image-viewer-zoom');
let imageReturnFocus;
let previousBodyOverflow;
const openImageViewer = (link) => {
  imageReturnFocus = link;
  const image = link.querySelector('img');
  viewerCaption.textContent = image?.alt || link.getAttribute('aria-label') || '图片预览';
  viewerImage.alt = image?.alt || '图片预览';
  viewerImage.src = link.href;
  imageViewer.querySelector('.image-viewer-original').href = link.href;
  viewerStage.classList.remove('is-zoomed');
  viewerZoom.setAttribute('aria-pressed', 'false');
  viewerZoom.textContent = '原尺寸';
  if (!imageViewer.open) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    imageViewer.showModal();
  }
  viewerStage.scrollTop = 0;
  viewerStage.scrollLeft = 0;
};
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const link = event.target.closest?.('a.image-preview-link');
  if (!link || link.hasAttribute('download')) return;
  if (typeof imageViewer.showModal !== 'function') return;
  event.preventDefault();
  openImageViewer(link);
});
imageViewer.querySelector('.image-viewer-close').addEventListener('click', () => imageViewer.close());
imageViewer.addEventListener('click', (event) => {
  if (!event.target.closest('img, button, a')) imageViewer.close();
});
viewerZoom.addEventListener('click', () => {
  const zoomed = viewerStage.classList.toggle('is-zoomed');
  viewerZoom.setAttribute('aria-pressed', String(zoomed));
  viewerZoom.textContent = zoomed ? '适应屏幕' : '原尺寸';
});
viewerImage.addEventListener('error', () => {
  viewerCaption.textContent = '图片暂时没加载出来，可以点击「打开原图」重试～';
});
imageViewer.addEventListener('close', () => {
  document.body.style.overflow = previousBodyOverflow || '';
  viewerImage.removeAttribute('src');
  if (imageReturnFocus?.isConnected) imageReturnFocus.focus({ preventScroll: true });
});
const currentPage = location.pathname.split('/').pop() || 'index.html';
const siteHeader = document.querySelector('.site-header');
const headerBrand = siteHeader?.querySelector('.brand');
const returnLinks = Array.from(document.querySelectorAll('main a')).filter((link) => /^(?:←\s*)?返回/.test(link.textContent.trim()));
const primaryReturn = document.querySelector('.case-back') || (currentPage !== 'index.html' ? returnLinks[0] : null);
if (headerBrand && primaryReturn) {
  const identityGroup = document.createElement('div');
  identityGroup.className = 'header-identity';
  headerBrand.before(identityGroup);
  primaryReturn.className = 'header-back';
  identityGroup.append(headerBrand, primaryReturn);
  returnLinks.forEach((link) => {
    if (link !== primaryReturn) link.remove();
  });
}
const pageHints = {
  'index.html': ['来挑一个喜欢的项目看看吧～', '拖一拖就能给我换个位置，轻轻点我也会有回应哦～', '想聊聊作品？封面就有联系方式呀～'],
  'resume.html': ['简历还在更新中～可以先逛逛作品呀！'],
  'game-marketing.html': ['版本活动、官号运营、AI 创作，想先看哪一个呀～', '喜欢创意作品的话，可以先逛逛 AIGC 那一栏哦～'],
  'campaign-operations.html': ['资料片、赛事和预约 H5 都在这里啦～点卡片就能展开看！', '想看看活动怎么落地？去 H5 案例里找找吧～'],
  'creator-data.html': ['达人合作和数据审核都整理好啦～顶部导航可以切换哦！', '再往下看看，还有数据分析与 AI 审核的小实践～'],
  'expansion-events.html': ['左边看需求，右边看成品～两张长图都可以单独滚动哦！', '新闻可以切换，原文入口也留好啦～', '总决赛照片可以左右滑动，一起看看现场吧～'],
  'official-daily.html': ['长图可以慢慢往下滑，图片也能点开看大图哦～', '左边选新闻，右边慢慢读～也可以去官网看原文呀！'],
  'aigc-creative.html': ['这里藏着一些创意作品～点图片就能看大图啦！', '想看动起来的画面？点一下视频播放吧～', '好奇制作过程的话，页面下面也整理好啦～'],
  'h5-activities.html': ['需求稿和成品摆在一起啦～可以边滑边对照着看哦！', '想看看活动页面？「查看正式活动页」就是入口啦～', '右边是项目信息，下面还有三组卖点视觉哦～'],
  'product-marketing.html': ['产品手册、销售话术和市场研究，都在这里啦～', '图片可以点开看～旁边也写清楚了具体分工哦！'],
  'global-brand.html': ['一起逛逛海外营销、英文设计和市场分析吧～', '想换个方向？左上角的返回按钮随时带你回去哦～'],
  'content-ai-lab.html': ['学习内容、游戏和 AI 创作，都在这一页相遇啦～', '游戏可以去 itch.io 试玩哦～创作过程也在下面！']
};
const petMessages = pageHints[currentPage] || ['图片可以点开看，长图也能慢慢滑哦～', '想回去逛逛？左上角有返回按钮呀～'];
document.querySelector('.pet-wrap')?.remove();
const petWrap = document.createElement('aside');
petWrap.className = 'pet-wrap site-pet';
petWrap.classList.toggle('site-pet-home', currentPage === 'index.html');
petWrap.setAttribute('aria-label', '兔子作品集向导');
petWrap.innerHTML = '<div class="pet-bubble" id="petBubble" role="status" aria-live="polite" hidden></div><button class="pet-character" id="petButton" type="button" aria-label="点击兔子查看提示，拖拽或使用方向键移动" aria-controls="petBubble" aria-expanded="false" title="点我打招呼～拖动换位置"><img alt="" draggable="false"></button>';
petWrap.querySelector('img').src = new URL('assets/momo-rabbit-cutout.png', portfolioRoot).href;
document.body.append(petWrap);
const petButton = petWrap.querySelector('#petButton');
const petBubble = petWrap.querySelector('#petBubble');
let petIndex = 0;
let petTimer;
let petAnimation;
let petCelebrationTimer;
let petDrag;
let suppressPetClick = false;
const petPositionKey = 'portfolio-pet-position';
const animatePetBounce = (celebrate = false) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!celebrate && petAnimation?.playState === 'running') return;
  petAnimation?.cancel();
  petAnimation = petButton.querySelector('img').animate([
    { transform: 'translateY(0) rotate(0) scale(1)' },
    { transform: `translateY(${celebrate ? -16 : -10}px) rotate(-6deg) scale(1.04)`, offset: .35 },
    { transform: 'translateY(-3px) rotate(5deg) scale(1.01)', offset: .7 },
    { transform: 'translateY(0) rotate(0) scale(1)' }
  ], { duration: celebrate ? 650 : 480, easing: 'ease-out' });
  if (celebrate) {
    clearTimeout(petCelebrationTimer);
    petWrap.classList.add('is-celebrating');
    petCelebrationTimer = setTimeout(() => petWrap.classList.remove('is-celebrating'), 700);
  }
};
petButton.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'mouse' && !petDrag) animatePetBounce();
});
const closePetBubble = () => {
  clearTimeout(petTimer);
  petBubble.hidden = true;
  petButton.setAttribute('aria-expanded', 'false');
};
const placePet = (left, top) => {
  const bounds = petButton.getBoundingClientRect();
  const maxLeft = Math.max(0, window.innerWidth - bounds.width - 8);
  const maxTop = Math.max(0, window.innerHeight - bounds.height - 8);
  const nextLeft = Math.max(Math.min(8, maxLeft), Math.min(left, maxLeft));
  const nextTop = Math.max(Math.min(8, maxTop), Math.min(top, maxTop));
  petWrap.style.left = `${nextLeft}px`;
  petWrap.style.top = `${nextTop}px`;
  petWrap.style.right = 'auto';
  petWrap.style.bottom = 'auto';
  const bubbleWidth = Math.min(280, window.innerWidth - 16);
  const bubbleLeft = Math.max(8, Math.min(nextLeft + bounds.width - bubbleWidth, window.innerWidth - bubbleWidth - 8));
  petWrap.style.setProperty('--pet-bubble-offset', `${bubbleLeft - nextLeft}px`);
  petWrap.classList.toggle('pet-near-top', nextTop < 170);
};
const savePetPosition = () => {
  const bounds = petButton.getBoundingClientRect();
  const position = {
    left: bounds.left / Math.max(1, window.innerWidth - bounds.width),
    top: bounds.top / Math.max(1, window.innerHeight - bounds.height)
  };
  try { localStorage.setItem(petPositionKey, JSON.stringify(position)); } catch {}
};
const restorePetPosition = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(petPositionKey));
    if (!saved || !Number.isFinite(saved.left) || !Number.isFinite(saved.top)) return;
    const bounds = petButton.getBoundingClientRect();
    placePet(saved.left * (window.innerWidth - bounds.width), saved.top * (window.innerHeight - bounds.height));
  } catch {}
};
restorePetPosition();
window.addEventListener('resize', () => {
  closePetBubble();
  restorePetPosition();
});
petButton.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  const bounds = petButton.getBoundingClientRect();
  petDrag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, left: bounds.left, top: bounds.top, moved: false };
  suppressPetClick = false;
  petButton.setPointerCapture(event.pointerId);
});
petButton.addEventListener('pointermove', (event) => {
  if (!petDrag || petDrag.pointerId !== event.pointerId) return;
  const deltaX = event.clientX - petDrag.startX;
  const deltaY = event.clientY - petDrag.startY;
  if (!petDrag.moved && Math.hypot(deltaX, deltaY) < 6) return;
  if (!petDrag.moved) closePetBubble();
  petDrag.moved = true;
  petWrap.classList.add('is-dragging');
  placePet(petDrag.left + deltaX, petDrag.top + deltaY);
});
const finishPetDrag = (event) => {
  if (!petDrag || petDrag.pointerId !== event.pointerId) return;
  suppressPetClick = petDrag.moved && event.type !== 'pointercancel';
  if (petDrag.moved) savePetPosition();
  petDrag = null;
  petWrap.classList.remove('is-dragging');
  if (petButton.hasPointerCapture(event.pointerId)) petButton.releasePointerCapture(event.pointerId);
};
petButton.addEventListener('pointerup', finishPetDrag);
petButton.addEventListener('pointercancel', finishPetDrag);
petButton.addEventListener('lostpointercapture', () => {
  petDrag = null;
  petWrap.classList.remove('is-dragging');
});
petButton.addEventListener('keydown', (event) => {
  const offsets = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] };
  if (!offsets[event.key]) return;
  event.preventDefault();
  closePetBubble();
  const bounds = petButton.getBoundingClientRect();
  placePet(bounds.left + offsets[event.key][0], bounds.top + offsets[event.key][1]);
  savePetPosition();
});
petButton.addEventListener('click', (event) => {
  if (suppressPetClick && event.detail !== 0) {
    suppressPetClick = false;
    return;
  }
  suppressPetClick = false;
  const bounds = petButton.getBoundingClientRect();
  placePet(bounds.left, bounds.top);
  clearTimeout(petTimer);
  petBubble.textContent = petMessages[petIndex % petMessages.length];
  petIndex += 1;
  petBubble.hidden = false;
  petButton.setAttribute('aria-expanded', 'true');
  animatePetBounce(true);
  petTimer = setTimeout(closePetBubble, 6500);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closePetBubble();
});
document.addEventListener('pointerdown', (event) => {
  if (!petWrap.contains(event.target)) closePetBubble();
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('is-visible');
  });
}, { threshold: 0.12 });

document.querySelectorAll('.category-tile, .timeline-item, .capability-list div').forEach((element) => {
  element.setAttribute('data-reveal', '');
  observer.observe(element);
});

document.querySelectorAll('.news-reader').forEach((reader) => {
  const tabs = reader.querySelectorAll('.news-tab');
  const shots = reader.querySelectorAll('.news-shot');
  const viewer = reader.querySelector('.news-viewer');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('is-active'));
      shots.forEach((s) => s.classList.remove('is-active'));
      tab.classList.add('is-active');
      reader.querySelector('#' + tab.dataset.target)?.classList.add('is-active');
      if (viewer) viewer.scrollTop = 0;
    });
  });
});

document.querySelectorAll('.article-selector').forEach((selector) => {
  const articleTabs = Array.from(selector.querySelectorAll('[data-article]'));
  const selectArticle = (selectedTab) => {
    articleTabs.forEach((articleTab) => {
      const selected = articleTab === selectedTab;
      articleTab.setAttribute('aria-selected', String(selected));
      articleTab.tabIndex = selected ? 0 : -1;
      document.getElementById(articleTab.dataset.article).hidden = !selected;
    });
  };
  articleTabs.forEach((articleTab, index) => {
    articleTab.addEventListener('click', () => selectArticle(articleTab));
    articleTab.addEventListener('keydown', (event) => {
      let nextIndex;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % articleTabs.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + articleTabs.length) % articleTabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = articleTabs.length - 1;
      if (nextIndex === undefined) return;
      event.preventDefault();
      selectArticle(articleTabs[nextIndex]);
      articleTabs[nextIndex].focus();
    });
  });
});
