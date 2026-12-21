const { abdicar } = competirPorElLiderazgo(arrancarComoLider);

// Caso legitimo: cerrar la sesion o desmontar la aplicacion incrustada
botonCerrarSesion.addEventListener('click', async () => {
  abdicar();                 // libera el bloqueo y desmonta el trabajo del lider
  await terminado;           // esperar a que la salida ordenada acabe
});
