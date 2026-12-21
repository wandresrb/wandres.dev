// SoA: una estructura de arrays. Los mismos 64 bytes, repartidos.
@group(0) @binding(0) var<storage, read_write> pos:   array<vec4f>;
@group(0) @binding(1) var<storage, read_write> vel:   array<vec4f>;
@group(0) @binding(2) var<storage, read_write> color: array<vec4f>;
@group(0) @binding(3) var<storage, read_write> attrs: array<vec4f>;
