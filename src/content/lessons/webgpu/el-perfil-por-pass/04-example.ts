const pass = encoder.beginRenderPass({
  colorAttachments: [attachmentPrincipal],
  depthStencilAttachment: attachmentProfundidad,
  timestampWrites: perfilador.marcas("geometria"),
});
