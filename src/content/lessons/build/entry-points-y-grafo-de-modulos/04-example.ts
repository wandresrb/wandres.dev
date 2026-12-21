// El crawl, en pseudocódigo: la esencia de descubrir el grafo
function crawl(id, grafo) {
  if (grafo.has(id)) return;          // memoizacion: cada nodo una vez
  const fuente = cargar(id);
  const codigo = transformar(fuente);
  const ast = parsear(codigo);
  const modulo = { id, imports: [] };
  grafo.set(id, modulo);
  for (const spec of importsDe(ast)) {  // analisis estatico del AST
    const idDep = resolver(spec, id);
    modulo.imports.push(idDep);
    crawl(idDep, grafo);               // recursion sobre cada dependencia
  }
}
