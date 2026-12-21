// Identificador denso: lista de digitos comparada lexicograficamente
const BASE = 256;

function entre(izq, der) {
  const salida = [];
  for (let i = 0; ; i++) {
    const a = izq[i] ?? 0;
    const b = der[i] ?? BASE;
    if (b - a > 1) {
      salida.push(a + 1 + Math.floor(Math.random() * (b - a - 1)));
      return salida; // cabe un digito: hemos terminado
    }
    salida.push(a); // no cabe: copiamos y alargamos un nivel mas
  }
}

entre([1], [2]);        // por ejemplo [1, 137]: la longitud crece un nivel
entre([1, 137], [2]);   // [1, 200] o similar: aun cabe sin alargar
