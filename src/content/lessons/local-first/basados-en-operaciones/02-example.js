// Preparar mira el estado local; efectuar no puede mirar nada local
function prepararInsertar(estado, indice, texto, replica) {
  const anterior = estado.orden[indice - 1]?.id ?? null; // se resuelve aqui
  return {
    tipo: "insertar",
    id: `${replica}:${estado.reloj + 1}`,               // identidad estable
    anterior,
    texto,
  };
}

function efectuar(estado, op) {
  if (estado.vistas.has(op.id)) return estado; // defensa, no garantia
  const pos = op.anterior === null ? 0 : indiceDe(estado, op.anterior) + 1;
  return insertarEn(estado, pos, op);
}
