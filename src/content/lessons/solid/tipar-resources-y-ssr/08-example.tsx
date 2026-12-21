import { type Resource } from "solid-js";

function EstadoDe<T>(props: { recurso: Resource<T> }) {
  return (
    <Switch>
      <Match when={props.recurso.loading}>Cargando</Match>
      <Match when={props.recurso.error}>Hubo un error</Match>
      <Match when={props.recurso()}>Listo</Match>
    </Switch>
  );
}
