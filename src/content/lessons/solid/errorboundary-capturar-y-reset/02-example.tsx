import { ErrorBoundary } from "solid-js";

<ErrorBoundary
  fallback={(err, reset) => (
    <div role="alert">
      <p>Se rompió algo: {err.message}</p>
      <button onClick={reset}>Reintentar</button>
    </div>
  )}
>
  <Panel />
</ErrorBoundary>;
