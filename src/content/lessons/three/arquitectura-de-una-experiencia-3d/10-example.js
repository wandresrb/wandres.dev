const maquina = crearMaquina((estado) => {
  contenedor.dataset.estado = estado;

  // Anuncio para tecnologias de asistencia
  const mensajes = {
    cargando: 'Cargando el visor tridimensional.',
    preparando: 'Preparando los materiales.',
    activo: 'Visor listo.',
    alternativa: 'Se muestran imágenes en lugar del visor interactivo.',
    error: 'No se ha podido cargar el visor.',
  };
  if (mensajes[estado]) regionViva.textContent = mensajes[estado];
});
