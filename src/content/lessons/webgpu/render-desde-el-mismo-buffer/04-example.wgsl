struct Camara {
  vistaProyeccion: mat4x4f,
  derecha: vec3f,          // eje X de la camara en espacio mundo
  _r0: f32,
  arriba: vec3f,           // eje Y de la camara en espacio mundo
  _r1: f32,
};
@group(0) @binding(0) var<uniform> cam: Camara;

struct Particula { pos: vec3f, vida: f32, vel: vec3f, masa: f32 };
@group(0) @binding(1) var<storage, read> parts: array<Particula>;

struct Salida {
  @builtin(position) clip: vec4f,
  @location(0) uv: vec2f,
  @location(1) intensidad: f32,
};

@vertex
fn vs(@builtin(vertex_index)   vi: u32,
      @builtin(instance_index) ii: u32) -> Salida {
  // Declarada como var de funcion: se puede indexar con un valor
  // que no es constante sin depender de extensiones del compilador.
  var esquinas = array<vec2f, 6>(
    vec2f(-1.0, -1.0), vec2f( 1.0, -1.0), vec2f(-1.0,  1.0),
    vec2f(-1.0,  1.0), vec2f( 1.0, -1.0), vec2f( 1.0,  1.0),
  );

  let q = parts[ii];
  let e = esquinas[vi];

  // El tamano se apaga con la vida: las particulas mueren encogiendo.
  let vida = clamp(q.vida, 0.0, 1.0);
  let tam = 0.06 * vida;

  // Billboard: desplazar en los ejes de la camara, no en los del mundo.
  let mundo = q.pos + cam.derecha * (e.x * tam) + cam.arriba * (e.y * tam);

  var s: Salida;
  s.clip = cam.vistaProyeccion * vec4f(mundo, 1.0);
  s.uv = e;
  s.intensidad = vida;
  return s;
}

@fragment
fn fs(en: Salida) -> @location(0) vec4f {
  // Disco con caida suave: descartar fuera del circulo evita el cuadrado.
  let r2 = dot(en.uv, en.uv);
  if (r2 > 1.0) { discard; }
  let alfa = (1.0 - r2) * (1.0 - r2) * en.intensidad;
  return vec4f(vec3f(1.0, 0.65, 0.25) * alfa, alfa);
}
