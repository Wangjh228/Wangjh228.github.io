// Native details retain click/keyboard support even without this enhancement.
document.querySelectorAll('.experience-projects').forEach((group) => {
  const cards = [...group.querySelectorAll('.project-disclosure')];
  if (!cards.length) return;
  const triggerBottoms = new Map();
  const previewHeights = new Map();
  // The quiet face stays low; the detailed face also uses the whitespace above it.
  const measure = () => {
    if (group.classList?.contains('portfolio-projects')) {
      cards.forEach(card => {
        if(card.open)return;
        const top=card.querySelector('summary h4').getBoundingClientRect().top;
        const bottom=card.querySelector('.project-cue').getBoundingClientRect().bottom;
        if(bottom>top)previewHeights.set(card,bottom-top);
      });
      group.style.setProperty('--portfolio-extra-offset',`${Math.round(Math.max(0,...previewHeights.values())*2/3)}px`);
    }
    const title = group.closest('.education').querySelector('.chapter-title-row');
    const titleBottom = title.getBoundingClientRect().bottom;
    const groupTop = group.getBoundingClientRect().top;
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const rise = Math.abs(rect.top - groupTop) < 2 ? Math.max(0, rect.top - titleBottom - 28) : 0;
      const copyBottom = card.querySelector('summary p').getBoundingClientRect().bottom;
      const previewOffset = parseFloat(window.getComputedStyle?.(card).getPropertyValue('--preview-offset')) || 0;
      const extraOffset = parseFloat(window.getComputedStyle?.(card).getPropertyValue('--portfolio-extra-offset')) || 0;
      const summaryHeight = Math.max(120, copyBottom - rect.top - previewOffset - extraOffset + 40);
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
      if (event.target?.closest('a,.shortcut-access')) return;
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

document.querySelectorAll('.shortcut-access').forEach(access => {
  const button=access.querySelector('.shortcut-toggle');
  const popup=access.querySelector('.shortcut-popup');
  let hideTimer;
  const hide=()=>{
    clearTimeout(hideTimer);
    access.classList.remove('is-open');
    popup.hidden=true;
    button.setAttribute('aria-expanded','false');
  };
  const fit=()=>{
    popup.style.transform='translateX(0px)';
    const rect=popup.getBoundingClientRect();
    const projectLeft=access.closest('.project-disclosure').getBoundingClientRect().left;
    const alignedLeft=Math.max(16,Math.min(projectLeft,window.innerWidth-16-rect.width));
    const shift=alignedLeft-rect.left;
    popup.style.transform=`translateX(${shift}px)`;
    const anchor=access.getBoundingClientRect();
    const bridgeLeft=Math.min(anchor.left,alignedLeft);
    const bridgeRight=Math.max(anchor.right,alignedLeft+rect.width);
    access.style.setProperty('--qr-bridge-left',`${bridgeLeft-anchor.left}px`);
    access.style.setProperty('--qr-bridge-width',`${bridgeRight-bridgeLeft}px`);
    button.setAttribute('aria-expanded','true');
  };
  const show=()=>{clearTimeout(hideTimer);popup.hidden=false;access.classList.add('is-open');fit();};
  hide();
  access.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')show();});
  access.addEventListener('focusin',show);
  access.addEventListener('pointerleave',()=>{hideTimer=setTimeout(hide,120);});
  popup.addEventListener('pointerenter',()=>clearTimeout(hideTimer));
  window.addEventListener('resize',()=>{if(!popup.hidden)fit();});
  access.addEventListener('focusout',event=>{if(!access.contains(event.relatedTarget))hide();});
  button.addEventListener('click',event=>{
    event.preventDefault();event.stopPropagation();
    if(event.detail===0)show();
    else if(access.classList.contains('is-open'))hide();else show();
  });
  access.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      hide();button.blur();
    }
  });
});
