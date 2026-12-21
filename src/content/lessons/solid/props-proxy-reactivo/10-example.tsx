function Marco(props: { titulo: string }) {
  // No leemos props.titulo aquí; se lo cedemos al hijo como getter vivo
  return <Cabecera texto={props.titulo} />;
}
