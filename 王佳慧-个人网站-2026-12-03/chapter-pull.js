// A single chapter arrow hangs from the fixed navigation divider.
(() => {
  const chapters = [...document.querySelectorAll('.education[data-station]')];
  const header = document.querySelector('.header');
  const ending = document.querySelector('.arrival');
  const overview = document.querySelector('.journey');
  if (!header || !chapters.length) return;
  const handle = document.createElement('button');
  handle.type = 'button';
  handle.className = 'chapter-pull header-chapter-pull';
  handle.hidden = true;
  handle.innerHTML = '<svg viewBox="0 0 36 129" width="40" height="132" fill="none" aria-hidden="true"><path d="M18 0 Q16 22 18 44 Q20 65 18 84 Q17 95 18 109 M11 103 L18 111 L25 103"/></svg>';
  header.append(handle);
  const noteDock = document.createElement('div');
  noteDock.className = 'header-slogan';
  noteDock.hidden = true;
  const firstColumn = document.createElement('span');
  const secondColumn = document.createElement('span');
  noteDock.append(firstColumn, secondColumn);
  header.append(noteDock);
  const notes = chapters.map(chapter => [
    chapter.querySelector('.note-first')?.textContent || '',
    chapter.querySelector('.note-second')?.textContent || ''
  ]);
  let shownChapter = -1;
  let visibleAxis = -1;
  let axisOpacity = 0;
  let destination = null;
  function update() {
    if (overview) {
      const firstTitle = chapters[0].querySelector('.chapter-title-row').getBoundingClientRect();
      const titleHeight = Math.max(1, firstTitle.height);
      const opacity = window.scrollY <= 0 ? 1 : Math.max(0, Math.min(1, (firstTitle.top - window.innerHeight + titleHeight * .5) / (titleHeight * 2.5)));
      // Hold the opening timeline at its initial viewport height; its departure
      // is a short fade, not an upward scroll. Clear the transform once hidden.
      overview.style.transform = opacity > 0 ? `translateY(${window.scrollY}px)` : '';
      overview.style.opacity = opacity.toFixed(3);
      overview.inert = opacity === 0;
    }
    const threshold = Math.max(78, window.innerHeight * .35);
    let current = -1;
    chapters.forEach((chapter, index) => {
      if (chapter.getBoundingClientRect().top <= threshold) current = index;
    });
    const atEnd = ending && ending.getBoundingClientRect().top <= threshold;
    handle.hidden = atEnd || window.scrollY <= 0;
    noteDock.hidden = handle.hidden || visibleAxis < 0;
    noteDock.style.opacity = String(axisOpacity);
    if (visibleAxis >= 0 && visibleAxis !== shownChapter) {
      [firstColumn.textContent, secondColumn.textContent] = notes[visibleAxis];
      if (notes[visibleAxis][0].startsWith('AI')) {
        const ai = document.createElement('span');
        ai.className = 'vertical-ai';
        ai.textContent = 'AI';
        firstColumn.replaceChildren(ai, document.createTextNode(notes[visibleAxis][0].slice(2)));
      }
      shownChapter = visibleAxis;
    }
    destination = current < 0 ? chapters[0] : chapters[current + 1] || ending;
    const english=document.documentElement.lang==='en';
    const label = destination?.querySelector('h2')?.textContent || (english?'Closing and contact':'结尾与联系方式');
    handle.setAttribute('aria-label', english?`Go to ${label}`:`前往${label}`);
  }
  handle.addEventListener('click', () => {
    update();
    if (!destination) return;
    destination.focus?.({ preventScroll: true });
    destination.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
  });
  window.addEventListener('scroll', update, { passive:true });
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  document.addEventListener('chapter-axis-change', event => {
    visibleAxis = event.detail.index;
    axisOpacity = event.detail.opacity;
    update();
  });
  document.addEventListener('languagechange', () => {
    chapters.forEach((chapter,index) => {
      notes[index]=[chapter.querySelector('.note-first').textContent,chapter.querySelector('.note-second').textContent];
    });
    shownChapter=-1;
    update();
  });
  update();
})();
