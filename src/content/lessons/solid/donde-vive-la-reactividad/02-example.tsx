function Perfil(props) {
  const [activo, setActivo] = createSignal(false);
  // el cuerpo: solo declaraciones. Nada de aqui "reacciona".
  const clase = () => (activo() ? "on" : "off"); // una funcion derivada

  return (
    <div class={clase()}>
      <span>{props.nombre}</span>
      <button onClick={() => setActivo(!activo())}>toggle</button>
    </div>
  );
}
