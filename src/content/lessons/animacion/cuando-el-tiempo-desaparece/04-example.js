const barra = document.querySelector('.progreso');

if ('ScrollTimeline' in window) {
  barra.animate(
    { transform: ['scaleX(0)', 'scaleX(1)'] },
    {
      fill: 'both',
      easing: 'linear',
      timeline: new ScrollTimeline({
        source: document.scrollingElement,
        axis: 'block',
      }),
    }
  );
}

/* Equivalente a scroll(root block) con transform-origin en el CSS */
