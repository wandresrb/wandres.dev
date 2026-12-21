const control = new TaskController({ priority: 'background' });

scheduler.postTask(() => precargarDetalle(id), { signal: control.signal });

// El usuario ha abierto justo ese detalle: ahora es urgente
tarjeta.addEventListener('click', () => {
  control.setPriority('user-blocking');
});
