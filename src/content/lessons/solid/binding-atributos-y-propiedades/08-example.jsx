import { mergeProps } from "solid-js";

function Boton(props) {
  // valores por defecto sin romper la reactividad de las props
  const c = mergeProps({ tipo: "button" }, props);
  return <button type={c.tipo} disabled={c.disabled} />;
}
