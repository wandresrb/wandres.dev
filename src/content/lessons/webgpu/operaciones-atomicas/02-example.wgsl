// En storage: compartido por todo el dispatch.
struct Contadores {
  vivas:  atomic<u32>,
  libres: atomic<u32>,
};
@group(0) @binding(0) var<storage, read_write> cont: Contadores;
@group(0) @binding(1) var<storage, read_write> histo: array<atomic<u32>, 256>;

// En workgroup: compartido solo por el grupo.
var<workgroup> histoLocal: array<atomic<u32>, 256>;
var<workgroup> maxLocal: atomic<u32>;
