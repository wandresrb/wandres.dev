const [datos, { refetch }] = createResource(fuente, cargar);

<ErrorBoundary
  fallback={(err, reset) => (
    <Fallo
      mensaje={err.message}
      onReintentar={() => {
        refetch(); // nueva peticion
        reset();   // y re-render del subarbol sobre el recurso recargado
      }}
    />
  )}
>
  <Vista datos={datos()} />
</ErrorBoundary>;
