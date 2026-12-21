struct Vista {
  viewProj : mat4x4<f32>,
  tamHiz   : vec2<f32>,   // dimensiones en texeles del nivel 0 de la piramide
  niveles  : u32,
  relleno  : u32,
};

struct Caja {
  centro  : vec3<f32>,
  relleno0: f32,
  extent  : vec3<f32>,
  relleno1: f32,
};

@group(0) @binding(0) var<uniform>             vista   : Vista;
@group(0) @binding(1) var<storage, read>       cajas   : array<Caja>;
@group(0) @binding(2) var<storage, read_write> visible : array<u32>;
@group(0) @binding(3) var hiz : texture_2d<f32>;

@compute @workgroup_size(64)
fn ocluir(@builtin(global_invocation_id) gid : vec3<u32>) {
  let i = gid.x;
  if (i >= arrayLength(&cajas)) {
    return;
  }
  // Lo que ya descarto el frustum no se vuelve a mirar.
  if (visible[i] == 0u) {
    return;
  }

  let c = cajas[i].centro;
  let e = cajas[i].extent;

  var minimo = vec3<f32>( 1e30,  1e30,  1e30);
  var maximo = vec3<f32>(-1e30, -1e30, -1e30);

  for (var k = 0u; k < 8u; k = k + 1u) {
    let s = vec3<f32>(
      select(-1.0, 1.0, (k & 1u) != 0u),
      select(-1.0, 1.0, (k & 2u) != 0u),
      select(-1.0, 1.0, (k & 4u) != 0u),
    );
    let clip = vista.viewProj * vec4<f32>(c + s * e, 1.0);
    // Si una esquina cruza el plano de la camara, la proyeccion no es valida:
    // se conserva el objeto. Falso positivo barato, falso negativo evitado.
    if (clip.w <= 0.0) {
      return;
    }
    let ndc = clip.xyz / clip.w;
    minimo = min(minimo, ndc);
    maximo = max(maximo, ndc);
  }

  // De NDC a coordenadas de textura. La y se invierte.
  let uvMin = vec2<f32>(minimo.x * 0.5 + 0.5, 0.5 - maximo.y * 0.5);
  let uvMax = vec2<f32>(maximo.x * 0.5 + 0.5, 0.5 - minimo.y * 0.5);

  let px    = (uvMax - uvMin) * vista.tamHiz;
  let lado  = max(max(px.x, px.y), 1.0);          // el max con 1 evita log2 de cero
  let nivel = min(u32(ceil(log2(lado))), vista.niveles - 1u);

  let dim = vec2<f32>(textureDimensions(hiz, nivel));
  let a = vec2<i32>(clamp(uvMin, vec2<f32>(0.0), vec2<f32>(1.0)) * dim);
  let b = vec2<i32>(clamp(uvMax, vec2<f32>(0.0), vec2<f32>(1.0)) * dim);
  let l = i32(nivel);

  let z00 = textureLoad(hiz, vec2<i32>(a.x, a.y), l).r;
  let z10 = textureLoad(hiz, vec2<i32>(b.x, a.y), l).r;
  let z01 = textureLoad(hiz, vec2<i32>(a.x, b.y), l).r;
  let z11 = textureLoad(hiz, vec2<i32>(b.x, b.y), l).r;
  let zOclusor = max(max(z00, z10), max(z01, z11));

  // minimo.z es la profundidad mas cercana de la caja. Si incluso su punto
  // mas cercano esta por detras del oclusor mas lejano, la caja esta tapada.
  if (minimo.z > zOclusor) {
    visible[i] = 0u;
  }
}
