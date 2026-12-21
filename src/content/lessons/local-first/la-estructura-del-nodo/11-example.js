// Comprobacion sobre un documento ya construido con ediciones concurrentes
let ok = true;
for (const n of ana.lista) if (n.padre && comparar(n.id, n.padre) <= 0) ok = false;
console.log("todo hijo tiene sello mayor que su padre:", ok);
