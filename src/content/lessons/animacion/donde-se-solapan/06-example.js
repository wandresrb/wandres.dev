elem.animate([{ translate: '0 0' }, { translate: '0 -40px' }],
  { duration: 500, easing: 'ease-out', fill: 'forwards' });

// Se suma al desplazamiento anterior en lugar de sustituirlo.
elem.animate([{ translate: '-3px 0' }, { translate: '3px 0' }],
  { duration: 60, iterations: 6, direction: 'alternate', composite: 'add' });
