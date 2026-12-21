type BotonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  variante: "solido" | "fantasma";
  cargando?: boolean;
};

function Boton(props: BotonProps) {
  const [propio, resto] = splitProps(props, ["variante", "cargando"]);
  // propio: Pick<BotonProps, "variante" | "cargando">
  // resto:  Omit<BotonProps, "variante" | "cargando">  -> atributos nativos del button
  return (
    <button disabled={propio.cargando} {...resto}>
      {propio.variante === "solido" ? "OK" : "..."}
    </button>
  );
}
