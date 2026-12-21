function xpath(expresion, raiz = document) {
  const resultado = document.evaluate(expresion, raiz, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
  return Array.from({ length: resultado.snapshotLength }, (_, i) => resultado.snapshotItem(i));
}
