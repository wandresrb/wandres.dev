struct Instancia {
  modelo : mat4x4f,
  color  : vec4f,
  params : vec4f,
};

@group(1) @binding(0) var<storage, read> instancias : array<Instancia>;
