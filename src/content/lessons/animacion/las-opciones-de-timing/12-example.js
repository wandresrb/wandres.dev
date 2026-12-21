// Retardo negativo: dura 750ms y termina en el 100%
el.animate(kf, { duration: 1000, delay: -250 });

// iterationStart: dura 1000ms, va del 25% al 100% y sigue del 0% al 25%
el.animate(kf, { duration: 1000, iterationStart: 0.25 });
