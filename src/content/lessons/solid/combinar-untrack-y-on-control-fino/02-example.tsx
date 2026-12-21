// Restar: casi todo dispara, salvo una lectura de contexto
createEffect(() => {
  const q = consulta();                   // gatillo
  const f = filtros();                    // gatillo
  const pag = untrack(() => pagina());    // solo lectura
  buscar(q, f, pag);
});

// Sumar: casi nada dispara, salvo una fuente
createEffect(
  on(consulta, () => {
    buscar(consulta(), filtros(), pagina()); // filtros y pagina solo se leen
  })
);
