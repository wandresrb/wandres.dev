async function mutarSeguro(nuevo) {
  await cancelarEnVuelo(["dato"]); // 1. cancelar carreras
  const snapshot = leer(["dato"]);  // 2. capturar el pasado
  escribir(["dato"], nuevo);        // 3. prediccion optimista
  try {
    await api.guardar(nuevo);       // 4. disparar la peticion
  } catch {
    escribir(["dato"], snapshot);   // rollback: restaura el snapshot
    avisar("No se pudo guardar");
  } finally {
    invalidar(["dato"]);            // reconciliar, pase lo que pase
  }
}
