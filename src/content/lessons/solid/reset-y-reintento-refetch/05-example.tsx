// recurso DENTRO del limite: reset lo re-crea y el fetcher corre solo
function Panel() {
  return (
    <ErrorBoundary fallback={(err, reset) => <button onClick={reset}>Reintentar</button>}>
      <Cargador /> {/* Cargador crea el recurso en su cuerpo: reset lo renace */}
    </ErrorBoundary>
  );
}
