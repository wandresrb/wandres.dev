// MAL: el objeto pasa al índice 1, incompatible con los demás.
const plPost = device.createPipelineLayout({ bindGroupLayouts: [bglFrame, bglPost] });

// BIEN: el hueco se preserva, el índice 2 sigue significando lo mismo.
const plPost = device.createPipelineLayout({
  bindGroupLayouts: [bglFrame, null, bglPost],
});
