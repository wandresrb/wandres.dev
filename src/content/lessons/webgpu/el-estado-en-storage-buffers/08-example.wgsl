// Caliente: lo que cambia cada frame y lee el integrador.
struct Cinematica { pos: vec3f, vida: f32, vel: vec3f, masa: f32 };
@group(0) @binding(1) var<storage, read_write> cine: array<Cinematica>;

// Frio: lo que se escribe al nacer y solo lee el render.
struct Aspecto { color: vec4f, tam: f32, semilla: f32, _r: vec2f };
@group(0) @binding(2) var<storage, read> aspecto: array<Aspecto>;
