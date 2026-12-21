const lww = {
  vacio: () => ({ t: 0, valor: null }),
  aplicar: (s, op) => ({ t: s.t + 1, valor: op.valor }),
  unir: (a, b) => (b.t >= a.t ? b : a),   // falta el desempate por replica
  iguales: (a, b) => a.t === b.t && a.valor === b.valor,
};

let encontrado = null;
for (let s = 0; s < 200 && !encontrado; s += 1) {
  const h = generar(motor(0xabc ^ s));
  if (!converge(h)) encontrado = h;
}

const minimo = reducir(encontrado, (h) => !converge(h));
console.log(encontrado.length, minimo.length);   // 40 2
console.log(JSON.stringify(minimo));
// [{"clase":"local","replica":0,"op":{"valor":0}},
//  {"clase":"local","replica":1,"op":{"valor":1}}]
