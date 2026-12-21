// Anexar de forma segura a una lista compartida.
fn anexar(v: u32) {
  let ranura = atomicAdd(&cont.vivas, 1u);   // reserva exclusiva
  if (ranura < arrayLength(&lista)) {
    lista[ranura] = v;
  }
}
