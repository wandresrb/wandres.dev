export function dibujarFotograma(m: Motor, escena: Escena, dt: number) {
  m.actualizarUniformes(escena, dt);            // 0

  const enc = m.device.createCommandEncoder({ label: 'fotograma' });

  m.pases.culling.ejecutar(enc, escena);        // 1
  m.pases.sombras.ejecutar(enc, escena);        // 2
  m.pases.prepass.ejecutar(enc, escena);        // 3
  m.pases.clusters.ejecutar(enc, escena);       // 4
  m.pases.opacos.ejecutar(enc, escena);         // 5
  m.pases.transparentes.ejecutar(enc, escena);  // 6
  m.pases.postproceso.ejecutar(enc, m.contexto.getCurrentTexture()); // 7
  m.pases.interfaz.ejecutar(enc);               // 8

  m.perfilador?.resolver(enc);
  m.device.queue.submit([enc.finish()]);        // 9
  m.perfilador?.leerSinBloquear();
}
