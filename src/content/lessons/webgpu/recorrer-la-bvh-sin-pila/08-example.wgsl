struct Nodo {
  min   : vec3<f32>,
  salto : u32,        // indice de escape: a donde ir si este nodo falla o se agota
  max   : vec3<f32>,
  datos : u32,        // 0 => nodo interno ; si no, (primera << 8) | cuenta
};

@group(0) @binding(0) var<storage, read> nodos      : array<Nodo>;
@group(0) @binding(1) var<storage, read> ordenPrims : array<u32>;
@group(0) @binding(2) var<storage, read> tris       : array<Triangulo>;
