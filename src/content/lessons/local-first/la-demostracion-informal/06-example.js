// La tesis, comprobada empiricamente sobre un conjunto de estados
const barajar = (xs) => [...xs].sort(() => Math.random() - 0.5);
const duplicar = (xs) => [...xs, ...xs.slice(0, 3)];

const base = [e1, e2, e3, e4, e5];
const referencia = estadoDe(base);

for (let i = 0; i < 1000; i++) {
  const variante = estadoDe(barajar(duplicar(base)));
  if (!iguales(variante, referencia)) throw new Error("no converge");
}
