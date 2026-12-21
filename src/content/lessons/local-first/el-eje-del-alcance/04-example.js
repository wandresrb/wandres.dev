// Punto de reanudacion unico: la ampliacion de permisos deja un agujero
const cambios = await red.desde(cursorGlobal); // no incluye lo antiguo recien autorizado

// Punto por ambito: lo recien autorizado arranca desde el principio
cursores[nuevoAmbito] = 0;
for (const [ambito, c] of Object.entries(cursores)) {
  const { cambios, siguiente } = await red.desde(ambito, c);
  local.integrar(cambios);
  cursores[ambito] = siguiente;
}
