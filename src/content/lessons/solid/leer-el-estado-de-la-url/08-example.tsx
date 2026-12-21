import { useLocation } from "@solidjs/router";
import { createEffect } from "solid-js";

export default function Analitica() {
  const location = useLocation();
  createEffect(() => {
    // Se re-ejecuta en cada navegacion, porque location es reactivo:
    registrarVista(location.pathname + location.search);
  });
  return null;
}
