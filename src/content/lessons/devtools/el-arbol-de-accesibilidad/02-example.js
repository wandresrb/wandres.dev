// Nombre y rol accesibles de todos los controles interactivos de la pagina
(async () => {
  const nodos = $$('button, a, input, select, textarea, [role]');
  const filas = [];
  for (const n of nodos) {
    filas.push({
      etiqueta: n.tagName.toLowerCase(),
      rol: await getAccessibleRole(n),
      nombre: await getAccessibleName(n)
    });
  }
  console.table(filas);
})();
