var<private> contador : u32;

fn f() {
  var contador = 0u;      // oculta la de modulo; legal y confuso
  contador = contador + 1u;
}
