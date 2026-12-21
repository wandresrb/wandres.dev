struct ArgsIndexado {
  indexCount    : u32,
  instanceCount : u32,
  firstIndex    : u32,
  baseVertex    : u32,
  firstInstance : u32,
};

struct ArgsNoIndexado {
  vertexCount   : u32,
  instanceCount : u32,
  firstVertex   : u32,
  firstInstance : u32,
};

@group(0) @binding(0) var<storage, read_write> args : array<ArgsIndexado>;
@group(0) @binding(1) var<storage, read>       lotes : array<DescripcionLote>;
@group(0) @binding(2) var<storage, read>       visibles : array<atomic<u32>>;

@compute @workgroup_size(64)
fn preparar(@builtin(global_invocation_id) gid : vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&args)) { return; }

  let lote = lotes[i];
  args[i].indexCount    = lote.numIndices;
  args[i].instanceCount = atomicLoad(&visibles[i]);  // lo decide la GPU
  args[i].firstIndex    = lote.primerIndice;
  args[i].baseVertex    = lote.primerVertice;
  args[i].firstInstance = 0u;
}
