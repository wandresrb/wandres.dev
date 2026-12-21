const pass = encoder.beginRenderPass({
  colorAttachments: [{ view: vistaColor, loadOp: "load", storeOp: "store" }],
  depthStencilAttachment: {
    view: vistaProfundidad,
    depthLoadOp: "load",
    depthStoreOp: "store",
  },
  occlusionQuerySet: querySet,
});
