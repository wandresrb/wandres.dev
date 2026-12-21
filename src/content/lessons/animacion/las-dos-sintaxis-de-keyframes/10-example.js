// Se desvanece desde su opacidad actual, sea cual sea
el.animate({ opacity: 0 }, { duration: 300, fill: 'forwards' });

// Equivalente explicito, si supieras la opacidad de partida
el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
