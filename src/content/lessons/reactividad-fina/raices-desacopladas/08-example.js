function duennoActual() { return Duenno; }

function conDuenno(duenno, fn) {
  const anterior = Duenno, obsAnterior = Observador;
  Duenno = duenno;
  Observador = null;                 // se restaura la propiedad, no el rastreo
  try { return fn(); } finally { Duenno = anterior; Observador = obsAnterior; }
}

// uso
efecto(() => {
  const d = duennoActual();
  setTimeout(() => {
    conDuenno(d, () => {
      const id = setInterval(tic, 1000);
      alLimpiar(() => clearInterval(id));   // ahora si se registra donde toca
    });
  }, 100);
});
