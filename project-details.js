// Native details retain click/keyboard support even without this enhancement.
document.querySelectorAll('.experience-projects').forEach((group) => {
  const cards = [...group.querySelectorAll('.project-disclosure')];
  if (!cards.length) return;
  const triggerBottoms = new Map();
  // The quiet face stays low; the detailed face also uses the whitespace above it.
  const measure = () => {
    const title = group.closest('.education').querySelector('.chapter-title-row');
    const titleBottom = title.getBoundingClientRect().bottom;
    const groupTop = group.getBoundingClientRect().top;
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const rise = Math.abs(rect.top - groupTop) < 2 ? Math.max(0, rect.top - titleBottom - 28) : 0;
      const copyBottom = card.querySelector('summary p').getBoundingClientRect().bottom;
      const previewOffset = parseFloat(window.getComputedStyle?.(card).getPropertyValue('--preview-offset')) || 0;
      const summaryHeight = Math.max(120, copyBottom - rect.top - previewOffset + 40);
      card.style.setProperty('--project-rise', `${rise}px`);
      card.style.setProperty('--project-summary-height', `${summaryHeight}px`);
      if (!card.open) {
        const trigger = card.querySelector('.project-cue')?.getBoundingClientRect?.();
        if (trigger?.height > 0) {
          const bottom = trigger.bottom - rect.top;
          triggerBottoms.set(card, bottom);
          card.style.setProperty('--project-trigger-bottom', `${bottom}px`);
        }
      }
    });
    const sharedBottom = Math.max(0, ...triggerBottoms.values());
    cards.forEach(card => card.style.setProperty('--project-shared-trigger-bottom', `${sharedBottom}px`));
  };
  measure();
  window.addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  let pinned = null;
  let closeTimer;
  const close = () => {
    cards.forEach((card) => { card.open = false; });
    pinned = null;
  };
  const show = (card) => {
    measure();
    clearTimeout(closeTimer);
    cards.forEach((other) => { other.open = other === card; });
    if (pinned !== card) pinned = null;
  };
  cards.forEach((card) => {
    const summary = card.querySelector('summary');
    const cue = card.querySelector('.project-cue');
    card.addEventListener('pointerenter', (event) => {
      if (card.open) clearTimeout(closeTimer);
    });
    cue.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') show(card);
    });
    card.addEventListener('pointerleave', () => {
      closeTimer = setTimeout(() => {
        if (!pinned && !card.contains(document.activeElement)) card.open = false;
      }, 200);
    });
    summary.addEventListener('click', (event) => {
      if (event.target?.closest('a')) return;
      event.preventDefault();
      if (pinned === card) close();
      else { show(card); pinned = card; }
    });
    card.addEventListener('focusout', () => {
      setTimeout(() => {
        if (!pinned && !card.contains(document.activeElement) && !card.matches(':hover')) card.open = false;
      }, 0);
    });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        clearTimeout(closeTimer);
        close();
        summary.focus({ preventScroll: true });
      }
    });
  });
});
