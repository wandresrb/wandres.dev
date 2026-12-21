import { getOwner, runWithOwner, createSignal, createEffect } from "solid-js";

function Sincronizado(props) {
  const owner = getOwner();
  const cliente = conectar(props.sala);

  cliente.alRecibir((datos) => {
    runWithOwner(owner, () => {
      const [estado, setEstado] = createSignal(datos);
      createEffect(() => pintar(estado()));   // hijo de Sincronizado
    });
  });

  onCleanup(() => cliente.desconectar());       // sincrono: no necesita re-entrar
  return <section />;
}
