const { easing, duracion } = muelle({ rigidez: 220, amortiguacion: 18 });

panel.animate(
  [{ translate: '0 24px', opacity: 0 }, { translate: '0 0', opacity: 1 }],
  { duration: duracion, easing, fill: 'forwards' }
);
