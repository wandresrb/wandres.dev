// La misma pieza de estado, tres disciplinas, tres costes.
// 1. Signal: libertad total, cero garantias estructurales.
const abierto = signal(false);
abierto.value = true; // nada impide ninguna transicion

// 2. Maquina: las transiciones ilegales no compilan como eventos validos.
type Estado = 'ocioso' | 'cargando' | 'error' | 'listo';
const transiciones: Record<Estado, Estado[]> = {
  ocioso: ['cargando'], cargando: ['error', 'listo'], error: ['cargando'], listo: [],
}; // reproducir desde 'listo' no existe: estado imposible, irrepresentable

// 3. Arquitectura formal: cada cambio es una accion serializable y auditable.
type Accion = { type: 'cargar' } | { type: 'exito'; datos: Datos } | { type: 'fallo' };
function reducer(estado: Estado, accion: Accion): Estado { /* ... */ }
