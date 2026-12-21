function clasificar(err: unknown): "ausente" | "reintentable" | "auth" | "fatal" {
  if (err instanceof HttpError) {
    if (err.status === 404) return "ausente";
    if (err.status === 401 || err.status === 403) return "auth";
    if (err.status >= 500) return "reintentable";
  }
  if (err instanceof NetworkError) return "reintentable";
  return "fatal";
}

<ErrorBoundary
  fallback={(err, reset) => (
    <Switch fallback={<Fatal err={err} />}>
      <Match when={clasificar(err) === "ausente"}><NoEncontrado /></Match>
      <Match when={clasificar(err) === "auth"}><IrALogin /></Match>
      <Match when={clasificar(err) === "reintentable"}>
        <button onClick={() => { refetch(); reset(); }}>Reintentar</button>
      </Match>
    </Switch>
  )}
>
  <Vista datos={datos()} />
</ErrorBoundary>;
