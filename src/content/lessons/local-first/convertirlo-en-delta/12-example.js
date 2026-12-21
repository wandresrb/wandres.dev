let full = 0, dlt = 0;
const perdido = [];
const B = poblar("B", 500, 120);
B.aplicar(d);
for (let ronda = 0; ronda < 50; ronda++) {
  A.add("extra-" + ronda);
  const dd = A.drenar();
  dlt += serializar(dd).length;
  full += serializar(A).length;
  if (ronda === 17) { perdido.push(dd); continue; }   // este delta se pierde
  B.aplicar(dd);
}
console.log("50 rondas -> estado completo:", full, "bytes | deltas:", dlt, "bytes");
console.log("ahorro:", (100 - (dlt / full) * 100).toFixed(2), "por ciento");
console.log("con un delta perdido convergen:", serializar(A) === serializar(B));
B.aplicar(perdido[0]);                                 // retransmision del que falto
console.log("tras retransmitir convergen:", serializar(A) === serializar(B));
