function encolarScan(pass, buffers, n) {
  const niveles = [];
  let conteo = n;
  while (conteo > 1) {
    niveles.push(conteo);
    conteo = Math.ceil(conteo / N);
  }
  // Bajada: scan por bloque en cada nivel.
  for (let k = 0; k < niveles.length; k++) {
    pass.setPipeline(pipeScanBloque);
    pass.setBindGroup(0, buffers.bajada[k]);
    pass.dispatchWorkgroups(Math.ceil(niveles[k] / N));
  }
  // Subida: sumar desfases en orden inverso, saltando el nivel mas alto.
  for (let k = niveles.length - 2; k >= 0; k--) {
    pass.setPipeline(pipeSumarDesfase);
    pass.setBindGroup(0, buffers.subida[k]);
    pass.dispatchWorkgroups(Math.ceil(niveles[k] / 256));
  }
}
