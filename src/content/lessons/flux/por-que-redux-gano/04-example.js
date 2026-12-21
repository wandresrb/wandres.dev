// un reducer puro: sin mutacion, sin efectos, sin sorpresas
function contador(estado = 0, accion) {
  switch (accion.type) {
    case "INCREMENTAR":
      return estado + 1;
    case "DECREMENTAR":
      return estado - 1;
    default:
      return estado; // ante lo desconocido, devuelve el estado intacto
  }
}
