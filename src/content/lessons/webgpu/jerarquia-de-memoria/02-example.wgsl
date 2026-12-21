// Array de structs: la invocacion i lee el campo pos de la particula i.
// Las lecturas de invocaciones vecinas estan separadas por 48 bytes.
struct Particula { pos: vec3f, vel: vec3f, vida: f32, tipo: u32 };
@group(0) @binding(0) var<storage, read> particulas: array<Particula>;

// Struct de arrays: las posiciones estan contiguas entre si.
// Las 32 invocaciones leen 32 vec3f consecutivos: coalescencia perfecta.
@group(0) @binding(0) var<storage, read> posiciones: array<vec3f>;
@group(0) @binding(1) var<storage, read> velocidades: array<vec3f>;
@group(0) @binding(2) var<storage, read> vidas: array<f32>;
