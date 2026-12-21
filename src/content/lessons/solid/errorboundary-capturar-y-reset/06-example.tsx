import { onError } from "solid-js";

function ConTelemetria(props: { children: JSX.Element }) {
  onError((err) => enviarASentry(err)); // observa, no detiene la propagacion
  return <>{props.children}</>;
}
