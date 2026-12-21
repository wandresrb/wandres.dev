function Seccion(props: { nombre: string; children: JSX.Element }) {
  return (
    <ErrorBoundary
      fallback={(err, reset) => <FalloSeccion nombre={props.nombre} err={err} onReset={reset} />}
    >
      <Suspense fallback={<Esqueleto />}>{props.children}</Suspense>
    </ErrorBoundary>
  );
}

<>
  <Seccion nombre="barra"><Barra /></Seccion>
  <Seccion nombre="feed"><Feed /></Seccion>
  <Seccion nombre="perfil"><Perfil /></Seccion>
</>;
