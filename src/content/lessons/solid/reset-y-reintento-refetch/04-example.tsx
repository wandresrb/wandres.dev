// recurso FUERA del limite: reset solo no recupera
function Panel() {
  const [datos] = createResource(fuente, cargar); // vive en el owner del padre
  return (
    <ErrorBoundary fallback={(err, reset) => <button onClick={reset}>Reintentar</button>}>
      <Vista datos={datos()} /> {/* reset re-monta esto, pero datos sigue roto */}
    </ErrorBoundary>
  );
}
