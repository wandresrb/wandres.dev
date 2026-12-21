const ana = crearReplica("ana"), beto = crearReplica("beto");
const base = escribir(ana, 0, "HOLA");
for (const op of base) recibir(beto, op);      // las dos parten de HOLA

const deAna = escribir(ana, 4, "-uno");        // ana teclea al final
const deBeto = escribir(beto, 4, "-dos");      // beto tambien, sin ver a ana

console.log("sellos de ana :", deAna.map((o) => clave(o.id)).join(" "));
console.log("sellos de beto:", deBeto.map((o) => clave(o.id)).join(" "));
console.log("padres de ana :", deAna.map((o) => clave(o.padre)).join(" "));
console.log("padres de beto:", deBeto.map((o) => clave(o.padre)).join(" "));
console.log("comparar el primero de beto con el primero de ana:", comparar(deBeto[0].id, deAna[0].id));

for (const op of deBeto) recibir(ana, op);
for (const op of deAna) recibir(beto, op);
console.log("resultado: ana =", texto(ana), " beto =", texto(beto));
