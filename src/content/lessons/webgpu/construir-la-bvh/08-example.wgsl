struct Nodo {
  min    : vec3<f32>,   // offset  0, 12 bytes
  indice : u32,         // offset 12: hoja -> primera primitiva | interno -> hijo derecho
  max    : vec3<f32>,   // offset 16, 12 bytes
  cuenta : u32,         // offset 28: 0 => nodo interno
};

@group(0) @binding(0) var<storage, read> nodos      : array<Nodo>;
@group(0) @binding(1) var<storage, read> ordenPrims : array<u32>;
