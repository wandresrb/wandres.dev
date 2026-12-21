function Pestana(props: { activa: boolean; deshabilitada: boolean }) {
  return (
    <button
      class="pestana"                          // clase base estatica
      classList={{
        "pestana--activa": props.activa,        // se anade o quita segun el booleano
        "pestana--off": props.deshabilitada,
        "pestana--activa pestana--grande": props.activa,  // varias clases por clave
      }}
    >
      {props.children}
    </button>
  );
}
