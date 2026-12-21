// Modificar un prototipo nativo: efecto global, se conserva siempre
Array.prototype.ultimo = function () { return this[this.length - 1]; };

// Asignar a globalThis
globalThis.__MI_APP__ = { version: '3.2' };

// Instalar un manejador global
window.addEventListener('error', reportarError);

// Crear un observador que se queda vivo
new PerformanceObserver(cb).observe({ type: 'longtask', buffered: true });
