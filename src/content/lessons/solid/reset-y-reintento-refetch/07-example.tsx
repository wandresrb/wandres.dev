const [datos, { refetch }] = createResource(fuente, cargar);

<ErrorBoundary
  fallback={(err, reset) => (
    <Fallo
      mensaje={err.message}
      onReintentar={() => {
        refetch(); // 1: nueva peticion, el recurso deja errored y pasa a refreshing
        reset();   // 2: re-monta los hijos para releer el recurso ya en recuperacion
      }}
    />
  )}
>
  <Suspense fallback={<Esqueleto />}>
    <Vista datos={datos()} />
  </Suspense>
</ErrorBoundary>;
