// Con conjunto: el vaciado recoge tambien lo anadido durante el vaciado
function vaciar(cola) {
  for (const efecto of cola) {
    cola.delete(efecto);                       // permite reencolarse mas tarde
    if (efecto.estado !== LIMPIO) actualizar(efecto);
  }
}
