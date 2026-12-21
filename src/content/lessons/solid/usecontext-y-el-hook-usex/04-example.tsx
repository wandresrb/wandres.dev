function Perfil() {
  const sesion = useContext(SesionContext); // BIEN: en el cuerpo, hay owner

  const alGuardar = () => {
    // MAL: aqui no hay owner; useContext(SesionContext) devolveria el default
    api.guardar(sesion.usuario); // usa la constante ya leida arriba
  };

  return <button onClick={alGuardar}>Guardar</button>;
}
