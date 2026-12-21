async function crearMapaDeSombras(
  device: GPUDevice,
  lado: number,
): Promise<GPUTexture | null> {
  device.pushErrorScope("out-of-memory");

  const textura = device.createTexture({
    label: `sombras-${lado}x${lado}`,
    size: [lado, lado],
    format: "depth32float",
    usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
  });

  const error = await device.popErrorScope();
  if (error) {
    textura.destroy();
    return null;
  }
  return textura;
}

// Degradar hasta que quepa, en vez de morir con pantalla negra.
async function mapaDeSombrasDisponible(device: GPUDevice): Promise<GPUTexture> {
  for (const lado of [4096, 2048, 1024]) {
    const t = await crearMapaDeSombras(device, lado);
    if (t) return t;
    console.warn(`[webgpu] no cabe un mapa de sombras de ${lado}, bajando`);
  }
  throw new Error("ni siquiera cabe un mapa de sombras de 1024");
}
