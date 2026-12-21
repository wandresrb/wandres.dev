// Un kernel escribe instanceCount, que es la palabra de indice 1.
struct ArgsDibujo { vertices: u32, instancias: u32, primerV: u32, primerI: u32 };
struct Contadores { vivas: atomic<u32>, libres: atomic<u32> };

@group(0) @binding(2) var<storage, read_write> cont: Contadores;
@group(0) @binding(3) var<storage, read_write> args: ArgsDibujo;

@compute @workgroup_size(1)
fn fijarConteo() {
  args.instancias = atomicLoad(&cont.vivas);
}
