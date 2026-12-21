const senales = {
  // Nucleos logicos. Correlaciona debilmente con la potencia de GPU.
  nucleos: navigator.hardwareConcurrency ?? 4,

  // GB de RAM, redondeado a la baja en potencias de dos. No en todos
  // los navegadores, y en algunos esta limitado a 8 como maximo.
  memoria: navigator.deviceMemory ?? 4,

  // Densidad de pixeles. Alta densidad significa mas pixeles que rellenar,
  // no mas potencia para rellenarlos.
  densidad: window.devicePixelRatio,

  // Tipo de puntero: 'coarse' sugiere movil o tableta.
  tactil: matchMedia('(pointer: coarse)').matches,
};
