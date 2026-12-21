function Tarjeta(props: { nombre: () => string; activo: () => boolean }) {
  return (
    <div class="tarjeta" classList={{ activa: props.activo() }}>
      <h2>Perfil</h2>
      <span>{props.nombre()}</span>
    </div>
  );
}
