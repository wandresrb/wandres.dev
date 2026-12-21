// El patron patologico: escribe, lee, escribe, lee...
function ajustarAlturas(elementos) {
  for (const el of elementos) {
    el.style.height = 'auto';                 // escritura: ensucia el arbol
    el.style.height = el.scrollHeight + 'px'; // lectura: fuerza el recalculo
  }
}
