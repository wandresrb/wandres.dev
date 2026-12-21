// Verificador de la invariante, util en pruebas
function comprobarSimetria(nodos) {
  for (const n of nodos) {
    if (n.fuentes) for (const f of n.fuentes) {
      if (!f.observadores.has(n)) throw new Error('arista hacia atras sin su pareja');
    }
    if (n.observadores) for (const o of n.observadores) {
      if (!o.fuentes.has(n)) throw new Error('arista hacia adelante sin su pareja');
    }
  }
}
