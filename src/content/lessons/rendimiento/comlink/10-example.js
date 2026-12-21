// MAL: mil viajes de ida y vuelta
const resultados = [];
for (const fila of filas) {
  resultados.push(await api.procesar(fila));   // 1000 mensajes
}

// BIEN: un viaje
const resultados = await api.procesarTodas(filas);
