function Padre() {
  const [datos] = createResource(fuente, cargar); // creado aqui, sin limite
  return <Hijo datos={datos} />; // el error no nace aqui: nadie lee todavia
}

function Hijo(props: { datos: Resource<Dato> }) {
  return (
    <ErrorBoundary fallback={(e) => <Fallo msg={e.message} />}>
      <span>{props.datos().valor}</span> {/* aqui se lee: aqui se captura */}
    </ErrorBoundary>
  );
}
