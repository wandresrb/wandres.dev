// Hitos de aplicacion que aparecen en la pista de tiempos del perfil
const hito = nombre => {
  performance.mark(nombre);
  // El intervalo desde la navegacion hasta el hito, visible como barra
  performance.measure('hasta ' + nombre, { start: 0, end: performance.now() });
};

// Colócalos en los puntos que definen la experiencia real de tu aplicacion
hito('app:script-ejecutado');

// ... tras montar el armazon de la interfaz
hito('app:armazon-visible');

// ... tras recibir y pintar los datos que el usuario venia a ver
hito('app:datos-pintados');

// ... cuando los manejadores estan puestos y la interfaz responde de verdad
hito('app:interactiva');

// Consulta rapida de todos los hitos registrados
console.table(
  performance.getEntriesByType('mark')
    .filter(m => m.name.startsWith('app:'))
    .map(m => ({ hito: m.name, ms: Math.round(m.startTime) }))
);
