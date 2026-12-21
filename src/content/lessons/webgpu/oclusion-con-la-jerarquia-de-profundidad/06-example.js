const niveles = Math.floor(Math.log2(Math.max(pirWidth, pirHeight))) + 1;

const pase = encoder.beginComputePass({ label: 'construir hi-z' });
pase.setPipeline(pipelineReducir);
for (let n = 1; n < niveles; n++) {
  const w = Math.max(1, pirWidth  >> n);
  const h = Math.max(1, pirHeight >> n);
  pase.setBindGroup(0, gruposPorNivel[n]);   // creados una vez, no por fotograma
  pase.dispatchWorkgroups(Math.ceil(w / 8), Math.ceil(h / 8));
}
pase.end();
