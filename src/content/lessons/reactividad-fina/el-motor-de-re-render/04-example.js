// Paso 2 y 3: comparar el arbol nuevo con el anterior y emitir parches
function diff(viejo, nuevo, camino = []) {
  if (viejo === undefined) return [{ op: 'crear', camino, nodo: nuevo }];
  if (nuevo === undefined) return [{ op: 'borrar', camino }];
  if (viejo.tipo !== nuevo.tipo) return [{ op: 'reemplazar', camino, nodo: nuevo }];

  const parches = [];
  for (const k of new Set([...Object.keys(viejo.props), ...Object.keys(nuevo.props)])) {
    if (viejo.props[k] !== nuevo.props[k]) {
      parches.push({ op: 'prop', camino, clave: k, valor: nuevo.props[k] });
    }
  }
  const n = Math.max(viejo.hijos.length, nuevo.hijos.length);
  for (let i = 0; i < n; i++) {
    const a = viejo.hijos[i], b = nuevo.hijos[i];
    if (typeof a === 'string' || typeof b === 'string') {
      if (a !== b) parches.push({ op: 'texto', camino: [...camino, i], valor: b });
    } else {
      parches.push(...diff(a, b, [...camino, i]));
    }
  }
  return parches;
}
