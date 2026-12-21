// Mal: estado subido al tope por si acaso. Radio de impacto: toda la app.
// store.menuUsuarioAbierto = false

// Bien: el estado vive donde se usa. Radio de impacto: este componente.
function MenuUsuario() {
  const [abierto, setAbierto] = useState(false);
  // nadie fuera puede corromper "abierto": no existe fuera de aqui
}
