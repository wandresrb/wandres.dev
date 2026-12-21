function ajustarCalidad( nivel ) {
  material.defines.OCTAVAS = nivel === 'alta' ? 6 : 2;
  material.needsUpdate = true;   // sin esto, no pasa nada
}
