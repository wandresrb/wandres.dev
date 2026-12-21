const n = senal(0);
console.log(n());        // fuera de todo: devuelve 0 y no pasa nada

const doble = n() * 2;   // captura el valor UNA vez, ya no es reactivo
