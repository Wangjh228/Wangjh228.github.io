const status = document.querySelector('#selection-status');

document.querySelectorAll('button[data-select]').forEach((button) => {
  let feedbackTimer;
  button.addEventListener('pointerleave', () => {
    clearTimeout(feedbackTimer);
    button.classList.remove('click-feedback', 'hover-reset');
  });
  button.addEventListener('click', () => {
    clearTimeout(feedbackTimer);
    button.classList.remove('hover-reset');
    button.classList.add('click-feedback');
    feedbackTimer = setTimeout(() => {
      button.classList.remove('click-feedback');
      button.classList.add('hover-reset');
    }, 140);
    const label = button.querySelector('.node-name')?.textContent || button.getAttribute('aria-label') || button.textContent;
    status.textContent = document.documentElement.lang==='en' ? `Selected: ${label.trim()}` : `已点击：${label.trim()}`;
    const targetId = button.getAttribute('data-scroll-target');
    if (targetId) {
      const target = document.getElementById(targetId);
      if (target) {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
      }
    }
  });
});
