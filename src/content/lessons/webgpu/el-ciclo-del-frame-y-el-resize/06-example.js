let profundidad = null;

function recrearTexturasDependientes(w, h) {
  profundidad?.destroy();          // liberar la anterior de forma explicita
  profundidad = device.createTexture({
    label: 'depth',
    size: [w, h],
    format: 'depth24plus',
    usage: GPUTextureUsage.RENDER_ATTACHMENT,
  });
}
