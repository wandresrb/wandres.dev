createEffect(
  on(
    seleccion,
    (id) => guardarPreferencia(id), // NO corre al montar
    { defer: true }                 // solo cuando seleccion cambie después
  )
);
