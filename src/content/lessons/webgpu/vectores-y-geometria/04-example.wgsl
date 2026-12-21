// En vez de esto:
if distance(p, centro) < radio { /* ... */ }

// Esto, sin raiz cuadrada:
let dif = p - centro;
if dot(dif, dif) < radio * radio { /* ... */ }
