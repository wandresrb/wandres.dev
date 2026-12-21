import { onError } from "solid-js";

function ConRegistro(props: { area: string; children: JSX.Element }) {
  onError((err) => {
    reportar({ area: props.area, mensaje: String(err), cuando: Date.now() });
  });
  return <>{props.children}</>;
}

// se compone con el limite: registra y ademas muestra fallback
<Seccion nombre="feed">
  <ConRegistro area="feed"><Feed /></ConRegistro>
</Seccion>;
