import { splitProps } from "solid-js";

function Boton(props) {
  // NO: const { variante, ...resto } = props  -> congela y pierde reactividad
  const [local, resto] = splitProps(props, ["variante"]);
  return <button class={local.variante} {...resto} />;
}
