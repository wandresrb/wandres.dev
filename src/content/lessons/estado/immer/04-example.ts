const raiz = { a: { x: 1 }, b: { y: 2 } };
const salida = produce(raiz, (d) => { d.a.x = 99; });
salida.b === raiz.b;   // true  -> 'b' intacto, misma referencia
salida.a === raiz.a;   // false -> 'a' cambio, referencia nueva
