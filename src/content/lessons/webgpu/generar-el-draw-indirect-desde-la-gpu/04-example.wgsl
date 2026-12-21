struct ArgsIndexado {
  indexCount    : u32,
  instanceCount : u32,
  firstIndex    : u32,
  baseVertex    : u32,
  firstInstance : u32,
};

@group(0) @binding(0) var<storage, read_write> args     : ArgsIndexado;
@group(0) @binding(1) var<storage, read>       contador : u32;

@compute @workgroup_size(1)
fn preparar() {
  args.indexCount    = 36u;         // los 36 indices de un cubo
  args.instanceCount = contador;    // lo unico que decide la GPU
  args.firstIndex    = 0u;
  args.baseVertex    = 0u;
  args.firstInstance = 0u;          // cero: sin indirect-first-instance
}
