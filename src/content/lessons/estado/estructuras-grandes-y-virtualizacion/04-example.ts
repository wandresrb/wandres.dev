type Estado = {
  porId: Record<string, Item>   // el indice de entidades
  orden: string[]               // la secuencia, separada del contenido
}

// cambiar un campo copia UN objeto y UN nivel del indice
const siguiente = {
  ...estado,
  porId: { ...estado.porId, [id]: { ...estado.porId[id], hecho: true } },
}
// las demas entidades conservan su identidad: quien lea otra no se invalida
// y el array de orden no cambia, asi que quien solo pinta la secuencia tampoco
