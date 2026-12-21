// Solapa con el final de la timeline un 25% de la duracion de ESTE tween.
tl.to('.a', { x: 100, duration: 2 }, '-=25%');   // solapa 0.5 s

// Empieza cuando la ANTERIOR lleva el 25% recorrido.
tl.to('.b', { y: 100 }, '<25%');

// Mismo punto que el anterior, expresado desde el final de la anterior.
tl.to('.b', { y: 100 }, '>-75%');

// Un 25% de la duracion de ESTE tween despues del inicio de la anterior.
tl.to('.b', { y: 100, duration: 4 }, '<+=25%');   // un segundo despues
