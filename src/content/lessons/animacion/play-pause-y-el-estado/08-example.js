const a = el.animate({ opacity: [1, 0] }, { duration: 500, fill: 'forwards' });

setTimeout(() => a.finish(), 100);  // el elemento se queda invisible
// setTimeout(() => a.cancel(), 100);  // el elemento vuelve a ser visible de golpe
