struct ArgsDibujo { vertices: u32, instancias: u32, primerV: u32, primerI: u32 };
@group(0) @binding(3) var<storage, read_write> args: ArgsDibujo;

@compute @workgroup_size(1)
fn preparar() {
  args.vertices   = 6u;
  args.instancias = atomicLoad(&cont.vivas);
  args.primerV    = 0u;
  args.primerI    = 0u;
}
