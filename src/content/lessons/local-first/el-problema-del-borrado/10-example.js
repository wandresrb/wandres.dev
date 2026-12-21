// El requisito minimo: retirar es anadir un hecho que se relaciona con otro
const hechos = new Set();

const anadir = (e) => hechos.add({ tipo: "alta", elemento: e, id: crypto.randomUUID() });
const retirar = (id) => hechos.add({ tipo: "baja", altaAfectada: id });

function valor(hechos) {
  const bajas = new Set([...hechos].filter((h) => h.tipo === "baja").map((h) => h.altaAfectada));
  const vivos = [...hechos].filter((h) => h.tipo === "alta" && !bajas.has(h.id));
  return new Set(vivos.map((h) => h.elemento));
}
