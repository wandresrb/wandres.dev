// Los layouts se crean UNA vez, en el ámbito del módulo.
const bglFrame    = device.createBindGroupLayout({ label: 'frame',     entries: [...] });
const bglObjeto   = device.createBindGroupLayout({ label: 'objeto',    entries: [...] });
const bglMatPBR   = device.createBindGroupLayout({ label: 'mat-pbr',   entries: [...] });
const bglMatToon  = device.createBindGroupLayout({ label: 'mat-toon',  entries: [...] });

// Frame y objeto en los índices bajos: los comparte todo el mundo.
const plPBR    = device.createPipelineLayout({
  label: 'pbr',    bindGroupLayouts: [bglFrame, bglObjeto, bglMatPBR] });
const plToon   = device.createPipelineLayout({
  label: 'toon',   bindGroupLayouts: [bglFrame, bglObjeto, bglMatToon] });
const plSombra = device.createPipelineLayout({
  label: 'sombra', bindGroupLayouts: [bglFrame, bglObjeto] });
