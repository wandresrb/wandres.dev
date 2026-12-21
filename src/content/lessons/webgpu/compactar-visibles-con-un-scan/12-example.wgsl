const TAM : u32 = 256u;

var<workgroup> tmp : array<u32, TAM>;   // 256 * 4 = 1024 bytes

@group(0) @binding(0) var<storage, read>       visible : array<u32>;
@group(0) @binding(1) var<storage, read_write> prefijo : array<u32>;
@group(0) @binding(2) var<storage, read_write> sumas   : array<u32>;

@compute @workgroup_size(256)
fn scanBloque(
  @builtin(global_invocation_id)   gid : vec3<u32>,
  @builtin(local_invocation_index) li  : u32,
  @builtin(workgroup_id)           wid : vec3<u32>,
) {
  let n = arrayLength(&visible);
  let i = gid.x;

  var v = 0u;
  if (i < n) {
    v = visible[i];
  }
  tmp[li] = v;
  workgroupBarrier();

  // Hillis-Steele: scan inclusivo en log2(256) = 8 pasos.
  // Leer en registro, barrera, escribir, barrera. Las barreras estan fuera
  // del if porque workgroupBarrier exige flujo de control uniforme.
  for (var paso = 1u; paso < TAM; paso = paso << 1u) {
    var suma = tmp[li];
    if (li >= paso) {
      suma = suma + tmp[li - paso];
    }
    workgroupBarrier();
    tmp[li] = suma;
    workgroupBarrier();
  }

  // De inclusivo a exclusivo: restar el propio valor.
  if (i < n) {
    prefijo[i] = tmp[li] - v;
  }

  // La ultima invocacion publica la suma total del bloque.
  if (li == TAM - 1u) {
    sumas[wid.x] = tmp[li];
  }
}
