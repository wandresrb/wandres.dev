requires packed_4x8_integer_dot_product;

@group(0) @binding(0) var<storage, read> a: array<u32>;   // 4 int8 por palabra
@group(0) @binding(1) var<storage, read> b: array<u32>;

// n es el numero de palabras, o sea la longitud del vector dividida por 4.
fn productoCuantizado(n: u32) -> i32 {
  var acc: i32 = 0;
  for (var k: u32 = 0u; k < n; k = k + 1u) {
    acc = acc + dot4I8Packed(a[k], b[k]);
  }
  return acc;
}
