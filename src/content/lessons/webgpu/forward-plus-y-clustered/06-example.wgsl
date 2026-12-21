struct Rejilla {
  invProj:     mat4x4f,
  tamPantalla: vec2f,
  tamTile:     vec2f,
  dims:        vec3u,   // 16, 9, 24
  cerca:       f32,
  lejos:       f32,
};

struct AABB { minimo: vec4f, maximo: vec4f };

@group(0) @binding(0) var<uniform> rejilla: Rejilla;
@group(0) @binding(1) var<storage, read_write> cajas: array<AABB>;

// Pixel de pantalla a una direccion en espacio de vista con la componente z valiendo -1
fn direccionVista(px: vec2f) -> vec3f {
  let ndc = px / rejilla.tamPantalla * 2.0 - 1.0;
  let p   = rejilla.invProj * vec4f(ndc.x, -ndc.y, 0.0, 1.0);   // z = 0 es el plano cercano
  let v   = p.xyz / p.w;
  return v / -v.z;
}

@compute @workgroup_size(16, 9, 1)
fn construirClusters(@builtin(global_invocation_id) gid: vec3u) {
  let idx = gid.x + rejilla.dims.x * (gid.y + rejilla.dims.y * gid.z);

  let dMin = direccionVista(vec2f(gid.xy) * rejilla.tamTile);
  let dMax = direccionVista(vec2f(gid.xy + vec2u(1u, 1u)) * rejilla.tamTile);

  // Particion exponencial en profundidad
  let razon  = rejilla.lejos / rejilla.cerca;
  let zCerca = rejilla.cerca * pow(razon, f32(gid.z)       / f32(rejilla.dims.z));
  let zLejos = rejilla.cerca * pow(razon, f32(gid.z + 1u)  / f32(rejilla.dims.z));

  let a = dMin * zCerca;   let b = dMin * zLejos;
  let c = dMax * zCerca;   let d = dMax * zLejos;

  cajas[idx] = AABB(
    vec4f(min(min(a, b), min(c, d)), 0.0),
    vec4f(max(max(a, b), max(c, d)), 0.0),
  );
}
