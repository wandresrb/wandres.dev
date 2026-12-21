function BarraSuperior(props: { activa: boolean }) {
  return (
    <div
      class="barra-progreso"
      classList={{ corriendo: props.activa }}
      role="presentation"
    />
  );
}

// <BarraSuperior activa={pending()} /> anclada arriba del todo
