// Las tres puertas conviven en una pantalla
import { A, useNavigate, Navigate } from "@solidjs/router";
import { Show } from "solid-js";

function Pantalla(props) {
  const navigate = useNavigate();
  return (
    <Show when={props.sesion} fallback={<Navigate href="/login" />}>
      <A href="/inicio" end>Inicio</A>
      <button onClick={() => navigate("/perfil")}>Ir al perfil</button>
    </Show>
  );
}
