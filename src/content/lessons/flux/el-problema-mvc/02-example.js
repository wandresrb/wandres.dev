// MVC con enlace de dos vias: la vista escribe en el modelo...
vistaMensajes.on("leer", () => modeloMensajes.marcarLeidos());

// ...y el modelo, al cambiar, actualiza vistas y OTROS modelos...
modeloMensajes.on("cambio", () => {
  vistaContador.repintar();
  modeloNotificaciones.recalcular(); // que a su vez dispara mas cambios
});

// ...y ese otro modelo vuelve a tocar la misma vista, cerrando un ciclo.
modeloNotificaciones.on("cambio", () => vistaContador.repintar());
