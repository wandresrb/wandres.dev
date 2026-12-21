// Solo para tests y depuracion.
const vigilancia = new FinalizationRegistry((etiqueta) => {
  console.log('recolectado:', etiqueta);
});

vigilancia.register(panel, 'panel de detalle #' + id);
// Si tras cerrar el panel y forzar recoleccion no aparece el mensaje,
// hay algo reteniendolo.
