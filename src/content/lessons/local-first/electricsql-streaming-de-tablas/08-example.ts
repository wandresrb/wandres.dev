// Patron 3: el estado optimista vive fuera del componente y sobrevive a la recarga
const estadoOptimista = proxyMap(JSON.parse(localStorage.getItem(CLAVE) ?? "[]"));
subscribe(estadoOptimista, () => {
  localStorage.setItem(CLAVE, JSON.stringify([...estadoOptimista]));
});

// La escritura local se retira cuando vuelve por la forma, no cuando responde la API
async function emparejar(stream, escritura) {
  await matchStream(stream, [escritura.operacion], porIdentificador(escritura));
  estadoOptimista.delete(escritura.id);
}
