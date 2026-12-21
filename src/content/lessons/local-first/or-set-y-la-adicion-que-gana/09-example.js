const A = crear("A");
let B = crear("B");

anadir(A, "cafe");             // A:1
B = mezclar(B, A);             // B ya conoce A:1
anadir(A, "cafe");             // A:2, concurrente con lo que hara B
retirar(B, "cafe");            // B mata A:1, la unica que vio

const final = mezclar(B, A);
contiene(final, "cafe");       // true: A:2 sobrevivio
vivas(final, "cafe");          // ["A:2"]
