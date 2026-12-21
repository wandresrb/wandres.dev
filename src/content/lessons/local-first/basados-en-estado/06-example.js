// Contador que sube y baja: dos mapas monotonos en lugar de uno mutable
const vacio = { mas: {}, menos: {} };

const mezclarPN = (a, b) => ({
  mas:   mezclar(a.mas,   b.mas),
  menos: mezclar(a.menos, b.menos),
});

const decrementar = (e, replica, n = 1) => ({
  ...e,
  menos: incrementar(e.menos, replica, n), // se anade al lado negativo
});

const valorPN = (e) => valor(e.mas) - valor(e.menos);
