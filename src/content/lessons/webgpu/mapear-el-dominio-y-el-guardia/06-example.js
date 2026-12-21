const TAM = 64;
const ANCHO = 4096;                                   // grupos en X, fijo
const total = Math.ceil(n / TAM);                     // grupos necesarios
const alto  = Math.ceil(total / ANCHO);               // grupos en Y
pass.dispatchWorkgroups(ANCHO, alto);
