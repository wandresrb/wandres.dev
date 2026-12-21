import { useContext } from "solid-js";

function Boton() {
  const tema = useContext(TemaContext); // "oscuro" si hay Provider, "claro" si no
  return <button classList={{ oscuro: tema === "oscuro" }}>Aceptar</button>;
}
