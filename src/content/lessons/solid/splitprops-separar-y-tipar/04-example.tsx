import { splitProps } from "solid-js";

function Boton(props: JSX.ButtonHTMLAttributes<HTMLButtonElement> & { variante: string }) {
  const [propio, resto] = splitProps(props, ["variante", "class"]);
  //     ┃ solo variante y class       ┃ todo lo demás, reactivo
  return (
    <button class={`btn-${propio.variante} ${propio.class ?? ""}`} {...resto} />
  );
}
