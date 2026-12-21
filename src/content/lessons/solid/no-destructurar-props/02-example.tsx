// ROTO: la reactividad muere en la primera línea
function Boton(props: { etiqueta: string }) {
  const { etiqueta } = props;        // getter leído una vez -> valor muerto
  return <button>{etiqueta}</button>; // nunca se actualizará
}

// CORRECTO: cada lectura reevalúa el getter dentro del JSX
function Boton(props: { etiqueta: string }) {
  return <button>{props.etiqueta}</button>; // arista viva
}
