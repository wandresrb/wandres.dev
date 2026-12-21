// Show DESTRUYE y recrea el subárbol cuando la condición cambia.
<Show when={!datos.loading} fallback={<Spinner />}>
  <Detalle datos={datos()} />
</Show>;

// Suspense RETIENE una sola instancia y solo alterna qué se ve.
<Suspense fallback={<Spinner />}>
  <Detalle datos={datos()} />
</Suspense>;
