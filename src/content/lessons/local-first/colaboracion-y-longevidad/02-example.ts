type Op = {
  id: string;        // generado localmente, unico
  depende: string[]; // operaciones que esta replica ya habia visto
  carga: unknown;    // la intencion editorial
};

// El estado es funcion del CONJUNTO de operaciones, nunca del orden de llegada.
function materializar(ops: Set<Op>): Documento {
  const ordenadas = ordenTotalDeterminista([...ops]);
  return ordenadas.reduce(aplicar, documentoVacio());
}
