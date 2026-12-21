// Alfa clásico: el fragmento se mezcla según su propio alfa.
const alfaNormal = {
  color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
  alpha: { srcFactor: 'one',       dstFactor: 'one-minus-src-alpha', operation: 'add' },
};

// Alfa premultiplicado: el color ya viene multiplicado por su alfa.
const premultiplicado = {
  color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
  alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
};

// Aditivo: para fuego, destellos y partículas luminosas. No necesita ordenación.
const aditivo = {
  color: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
  alpha: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
};
