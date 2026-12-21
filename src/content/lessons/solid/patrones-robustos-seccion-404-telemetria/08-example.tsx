function ConTelemetria(props: { area: string; children: JSX.Element }) {
  onError((err) => {
    if (err instanceof DOMException && err.name === "AbortError") return; // cancelado: no es fallo
    const esperado = err instanceof HttpError && err.status < 500;
    reportar({ area: props.area, err, nivel: esperado ? "info" : "error", cuando: Date.now() });
  });
  return <>{props.children}</>;
}
