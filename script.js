// =========================================
// 1) CUSTOM CURSOR (라임 십자선/도트)
//    - 데스크탑(마우스 환경)에서만 활성화
//    - 부드러운 lag으로 마우스를 따라옴
//    - 링크/이미지 위에 호버하면 모양 변형
// =========================================

(function initCustomCursor() {
  // 터치 디바이스 감지 — 마우스가 없으면 커스텀 커서를 띄우지 않음
  const isTouch =
    window.matchMedia('(hover: none)').matches ||
    'ontouchstart' in window;
  if (isTouch) return;

  const cursor = document.querySelector('.cursor');
  if (!cursor) return;

  // body에 클래스 부여 → 시스템 커서 숨김 + 커서 보이게
  document.body.classList.add('has-custom-cursor');

  // 실제 마우스 좌표
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  // 커서가 따라가는 좌표 (살짝 늦게 따라옴)
  let curX = mouseX;
  let curY = mouseY;

  // lag 정도: 1이면 즉시, 작을수록 느리게 따라옴
  const ease = 0.18;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // 페이지에서 마우스가 벗어났을 때
  window.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
  });
  window.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
  });

  // requestAnimationFrame으로 부드러운 lag 구현
  function render() {
    curX += (mouseX - curX) * ease;
    curY += (mouseY - curY) * ease;
    // translate3d로 GPU 가속 + 가운데 정렬을 위한 -50%
    cursor.style.transform =
      `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(render);
  }
  render();

  // === 호버 대상 정의 ===
  // 일반 링크/버튼 (도트만 살짝 커짐)
  const linkTargets = 'a, button, .nav-links a, .pill, input, textarea, label';
  // 이미지/카드 (큰 원으로 확장 + 회전)
  const imageTargets = '.grid-item, .row, .send-btn';

  document.querySelectorAll(linkTargets).forEach((el) => {
    // 이미지 대상이 동시에 매칭되면 이미지 효과 우선
    if (el.matches(imageTargets)) return;
    el.addEventListener('mouseenter', () => cursor.classList.add('is-hover-link'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover-link'));
  });

  document.querySelectorAll(imageTargets).forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-hover-image'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover-image'));
  });
})();


// =========================================
// 2) SCROLL FADE-IN
//    .fade-in 요소가 화면에 들어오면 .is-visible 클래스 추가
// =========================================

const fadeEls = document.querySelectorAll('.fade-in');
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReduced) {
  fadeEls.forEach((el) => el.classList.add('is-visible'));
} else if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  fadeEls.forEach((el) => observer.observe(el));
} else {
  fadeEls.forEach((el) => el.classList.add('is-visible'));
}
// =========================================
// 0) PHOTO MARQUEE
//    - Clone each photo row once so the horizontal flow loops cleanly.
// =========================================

(function initPhotoMarquee() {
  document.querySelectorAll('.work-set:not([hidden]) .grid .row').forEach((row) => {
    const items = Array.from(row.children);

    items.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.setAttribute('tabindex', '-1');
      row.appendChild(clone);
    });
  });
})();

// =========================================
// 3) IMAGE LIGHTBOX
//    - Open a larger preview instead of jumping to the page top.
// =========================================

(function initImageLightbox() {
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = document.querySelector('.lightbox-img');
  const closeBtn = document.querySelector('.lightbox-close');

  if (!lightbox || !lightboxImg || !closeBtn) return;

  function openLightbox(img) {
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || 'Expanded photo';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    lightboxImg.src = '';
    lightboxImg.alt = '';
  }

  document.addEventListener('click', (event) => {
    const item = event.target.closest('.grid-item');
    if (!item) return;

    const img = item.querySelector('img');
    if (!img) return;

    event.preventDefault();
    openLightbox(img);
  });

  closeBtn.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });
})();
