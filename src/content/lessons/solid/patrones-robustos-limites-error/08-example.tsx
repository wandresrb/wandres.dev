import { ErrorBoundary, Show, createSignal } from "solid-js";

function ConReintentos(props: { max?: number; children: JSX.Element }) {
  const max = props.max ?? 3;
  const [intentos, setIntentos] = createSignal(0);
  return (
    <ErrorBoundary
      fallback={(err, reset) => (
        <div role="alert">
          <p>{err.message}</p>
          <Show
            when={intentos() < max}
            fallback={<p>Se agotaron los reintentos. Contacta con soporte.</p>}
          >
            <button
              onClick={() => {
                setIntentos((n) => n + 1);
                setTimeout(reset, 2 ** intentos() * 200); // 200, 400, 800 ms
              }}
            >
              Reintentar {intentos()} de {max}
            </button>
          </Show>
        </div>
      )}
    >
      {props.children}
    </ErrorBoundary>
  );
}
