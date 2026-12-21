let mut v = vec![1, 2, 3];

for x in &v {           // iter(): presta cada elemento como `&i32`
    print!("{x} ");     // 1 2 3   -- `v` sigue intacto
}

for x in &mut v {       // iter_mut(): presta cada elemento como `&mut i32`
    *x *= 10;           // muta en el sitio a través del préstamo exclusivo
}
println!("{v:?}");      // [10, 20, 30]

for x in v {            // into_iter(): CONSUME `v`, cada `x` es un `i32` por valor
    print!("{x} ");     // 10 20 30 -- tras el bucle, `v` ya no existe
}
