const layouts = {
  opaco:  device.createPipelineLayout({ label: 'opaco',  bindGroupLayouts: [f, m, o] }),
  sombra: device.createPipelineLayout({ label: 'sombra', bindGroupLayouts: [f, null, o] }),
  post:   device.createPipelineLayout({ label: 'post',   bindGroupLayouts: [layoutPost] }),
};
