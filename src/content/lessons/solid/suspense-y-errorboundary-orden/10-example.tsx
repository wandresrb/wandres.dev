import { useTransition } from "solid-js";

function BotonActualizar(props: { refetch: () => void }) {
  const [pendiente, empezar] = useTransition();
  return (
    <button disabled={pendiente()} onClick={() => empezar(() => props.refetch())}>
      {pendiente() ? "Actualizando..." : "Actualizar"}
    </button>
  );
}
