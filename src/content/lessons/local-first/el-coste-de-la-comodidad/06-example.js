// Cinco contadores baratos que convierten una sospecha en un diagnostico
const m = { commits: 0, avisos: 0, reejecuciones: 0, cambios: 0, repintados: 0 };

function entregar(s, filas, version) {
  m.reejecuciones++;
  if (igualEstructural(s.ultimo, filas)) return;   // falso positivo absorbido aqui
  m.cambios++;
  s.ultimo = filas;
  s.oyente(filas, version);
}

// Y la pregunta que ahorra mas tiempo que ninguna otra herramienta
console.debug('reejecuta', s.nombre, 'por', aviso.tablas, 'version', aviso.version);
