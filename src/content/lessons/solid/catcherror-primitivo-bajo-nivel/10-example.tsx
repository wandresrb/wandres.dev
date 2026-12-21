import { onError } from "solid-js";

function ConTelemetria(props: { area: string; children: JSX.Element }) {
  onError((err) => enviarASentry({ area: props.area, err })); // observa y registra
  return <>{props.children}</>;
}
