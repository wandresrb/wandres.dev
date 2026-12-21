import { mergeProps, splitProps } from "solid-js";

function Boton(props: { etiqueta: string; tamano?: string; onClick?: () => void }) {
  // Defaults reactivos sin congelar: 7.3
  const conDefaults = mergeProps({ tamano: "md" }, props);

  // Separar lo propio de lo que reenvías, sin rest destructivo: 7.4
  const [propio, resto] = splitProps(conDefaults, ["etiqueta"]);

  // Derivar sin perder reactividad: envuelve en función o memo
  const clase = () => `btn btn-${conDefaults.tamano}`;

  return (
    <button class={clase()} {...resto}>
      {propio.etiqueta}
    </button>
  );
}
