// Kernel elemento a elemento: 64, una dimension, sin memoria compartida.
@compute @workgroup_size(64)
fn escalar(@builtin(global_invocation_id) gid: vec3u) { /* ... */ }

// Kernel de reduccion: 256, para minimizar el numero de parciales.
@compute @workgroup_size(256)
fn reducir(@builtin(local_invocation_index) li: u32) { /* ... */ }

// Kernel de imagen: 8x8, cuadrado para minimizar el halo.
@compute @workgroup_size(8, 8)
fn desenfocar(@builtin(global_invocation_id) gid: vec3u) { /* ... */ }

// Kernel con tile: el tile manda, 16x16 = 256.
@compute @workgroup_size(16, 16)
fn gemm(@builtin(local_invocation_id) lid: vec3u) { /* ... */ }
