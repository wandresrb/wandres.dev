// Las tres leyes que una funcion de mezcla tiene que cumplir para que
// dos replicas converjan sin hablar entre ellas.
mezclar(a, b) === mezclar(b, a);                    // conmutativa
mezclar(mezclar(a, b), c) === mezclar(a, mezclar(b, c));  // asociativa
mezclar(a, a) === a;                                 // idempotente
