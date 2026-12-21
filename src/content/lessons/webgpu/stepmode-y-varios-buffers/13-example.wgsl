@group(1) @binding(0) var<storage, read> instancias : array<Instancia>;

@vertex
fn vs(@location(0) p : vec3f, @builtin(instance_index) i : u32) -> @builtin(position) vec4f {
let inst = instancias[i];
return camara.viewProj * inst.modelo * vec4f(p, 1.0);
}
