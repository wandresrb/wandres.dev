function Perfil() {
  onMount(async () => {
    const datos = await fetch("/api/perfil").then((r) => r.json());
    aplicar(datos);           // el componente ya esta en pantalla
  });
  return <section>...</section>;
}
