boton.addEventListener('click', async (e) => {
  if (boton.disabled) return;
  // Respuesta visual antes de cualquier trabajo: esto es lo que ve el usuario
  boton.disabled = true;
  boton.dataset.estado = 'enviando';
  try {
    await enviarPedido();
    boton.dataset.estado = 'listo';
  } catch {
    boton.dataset.estado = 'error';
    boton.disabled = false;
  }
});
