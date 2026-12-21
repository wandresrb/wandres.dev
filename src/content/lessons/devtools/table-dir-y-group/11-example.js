function conGrupo(titulo, fn) {
  console.groupCollapsed(titulo);
  try { return fn(); } finally { console.groupEnd(); }
}
conGrupo('validacion', () => { /* aqui puede haber return o throw */ });
