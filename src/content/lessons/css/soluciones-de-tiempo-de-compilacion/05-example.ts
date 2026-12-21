// pseudocodigo representativo del modelo, no de una API concreta
export const tarjeta = estilo({
  padding: tokens.espaciado[4],
  borderRadius: tokens.radio.md,
  selectors: {
    '&:hover': { background: tokens.superficie.elevada },
  },
});
