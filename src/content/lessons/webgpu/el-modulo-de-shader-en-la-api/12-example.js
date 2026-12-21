const modulo = device.createShaderModule({
  label: 'escena',
  code: fuente,
  compilationHints: [
    { entryPoint: 'vs', layout: disposicion },
    { entryPoint: 'fs', layout: disposicion },
  ],
});
