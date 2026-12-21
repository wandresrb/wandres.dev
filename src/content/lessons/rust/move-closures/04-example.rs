fn crea_sumador(base: i32) -> impl Fn(i32) -> i32 {
    move |x| x + base   // base se copia dentro del closure, que ahora la posee
}

let suma10 = crea_sumador(10);
println!("{}", suma10(5)); // 15
