// Spread the journey across the viewport while retaining the characters' size.
// Both ends of the ink line are anchored to the bridge, not to stretched artwork.
(() => {
  const stage = document.querySelector('.journey-stage');
  const svg = stage.querySelector('.journey-art');
  const route = svg.querySelector('.route');
  const bridgeJoin = svg.querySelector('.route-join');
  const parts = route.getAttribute('d').match(/M[^M]+/g).map(part =>
    [...part.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)]
      .map(([, x, y]) => [Number(x), Number(y)]));
  const images = [...svg.querySelectorAll('.scene-art')].map(image => ({
    image, x: Number(image.getAttribute('x')), width: Number(image.getAttribute('width')),
  }));
  function layout() {
    // Page width and route stay unchanged; only the illustration sizes shrink.
    const width = stage.clientWidth || stage.getBoundingClientRect().width;
    if (!width) return;
    const ratio = width / 1220;
    svg.setAttribute('viewBox', `0 0 ${width} 260`);
    for (const {image, x, width: imageWidth} of images) {
      image.setAttribute('x', (x + imageWidth / 2) * ratio - imageWidth / 2);
    }
    const leftEnd = 590 * ratio - 56.764;
    const rightStart = 590 * ratio + 56.12;
    const path = parts.map((points, index) => 'M ' + points.map(([x, y]) => {
      const nextX = index === 0
        ? x / 533.236 * leftEnd
        : rightStart + (x - 646.12) / (1220 - 646.12) * (width - rightStart);
      return `${nextX.toFixed(2)} ${y}`;
    }).join(' L ') + ' Z').join(' ');
    route.setAttribute('d', path);
    const bridgeCenter = 590 * ratio;
    bridgeJoin.setAttribute('d', `M ${leftEnd} 200 L ${bridgeCenter - 45.4112} 200 M ${bridgeCenter + 44.896} 200 L ${rightStart} 200`);
  }
  layout();
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(stage);
  else window.addEventListener('resize', layout);
})();
