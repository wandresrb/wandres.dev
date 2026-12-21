struct ArgsDispatch { x : u32, y : u32, z : u32, };

@group(0) @binding(0) var<storage, read_write> disp     : ArgsDispatch;
@group(0) @binding(1) var<storage, read>       contador : u32;

@compute @workgroup_size(1)
fn dimensionar() {
  disp.x = (contador + 63u) / 64u;   // ceil(contador / 64) con enteros
  disp.y = 1u;
  disp.z = 1u;
}
