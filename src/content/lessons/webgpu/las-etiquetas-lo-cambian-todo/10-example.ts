const gbuffer = new Fabrica(device, "gbuffer/");

const normales = gbuffer.textura({
  label: "normales",              // etiqueta real: "gbuffer/normales"
  size: [ancho, alto],
  format: "rgba16float",
  usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
});
