import { ErrorBoundary, createResource } from "solid-js";

function Perfil(props: { id: string }) {
  const [usuario] = createResource(() => props.id, cargarUsuario);
  return (
    <ErrorBoundary fallback={(err) => <p role="alert">{err.message}</p>}>
      <h1>{usuario()?.nombre}</h1> {/* leer usuario() en errored relanza aqui */}
    </ErrorBoundary>
  );
}
