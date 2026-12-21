// Responder al usuario: lo antes posible
scheduler.postTask(() => actualizarContadorCarrito(), { priority: 'user-blocking' });

// Preparar lo que se verá después
scheduler.postTask(() => renderizarRecomendaciones(), { priority: 'user-visible' });

// Nada de esto lo ve nadie
scheduler.postTask(() => enviarTelemetria(), { priority: 'background' });
