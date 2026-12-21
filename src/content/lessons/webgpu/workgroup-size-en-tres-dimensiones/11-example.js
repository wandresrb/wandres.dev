const wgsl = (TAM) => `
const TAM: u32 = ${TAM}u;
var<workgroup> buf: array<f32, TAM>;

@compute @workgroup_size(TAM)
fn main(@builtin(local_invocation_index) li: u32) {
  buf[li] = f32(li);
  workgroupBarrier();
  // ...
}`;
