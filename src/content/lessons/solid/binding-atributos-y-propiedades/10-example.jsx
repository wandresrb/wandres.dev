import { splitProps } from "solid-js";

function Campo(props) {
  // separa las props propias del resto, sin perder reactividad
  const [propias, resto] = splitProps(props, ["etiqueta"]);
  return (
    <label>
      {propias.etiqueta}
      <input {...resto} />
    </label>
  );
}
