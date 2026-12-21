// Convergencia: mismos estados, ordenes distintos, repeticiones arbitrarias
let a = incrementar(incrementar(crear(), "ana"), "ana"); // ana: 2
let b = incrementar(crear(), "ben");                     // ben: 1
let c = incrementar(crear(), "cen", 5);                  // cen: 5

const orden1 = fusionar(fusionar(a, b), c);
const orden2 = fusionar(c, fusionar(b, a));
const repetido = fusionar(fusionar(orden1, b), b);

valor(orden1);   // 8
valor(orden2);   // 8
valor(repetido); // 8
