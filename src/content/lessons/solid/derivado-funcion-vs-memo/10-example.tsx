const f = () => [...items()].sort(caro);             // funcion: ordena por lectura
const m = createMemo(() => [...items()].sort(caro)); // memo: ordena por cambio

// Cinco lectores en un mismo tick:
// f -> ordena cinco veces; m -> ordena una y sirve el mismo resultado cinco
