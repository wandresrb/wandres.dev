import { ErrorBoundary } from "solid-js";

function Seccion(props: { nombre: string; children: JSX.Element }) {
  return (
    <ErrorBoundary
      fallback={(err, reset) => (
        <div role="alert" class="seccion-caida">
          <p>La sección {props.nombre} no se pudo cargar.</p>
          <button onClick={reset}>Reintentar</button>
        </div>
      )}
    >
      {props.children}
    </ErrorBoundary>
  );
}

// si Feed falla, Barra y Perfil siguen en pie
<>
  <Seccion nombre="barra"><Barra /></Seccion>
  <Seccion nombre="feed"><Feed /></Seccion>
  <Seccion nombre="perfil"><Perfil /></Seccion>
</>;
