// El coste agregado es el producto, no la magnitud
const coste = (esperaMs, vecesPorSesion) => esperaMs * vecesPorSesion;

coste(3000, 2);    // la accion lenta y rara: se ve, se comenta, se prioriza
coste(180, 400);   // la accion rapida y constante: nadie la menciona nunca
