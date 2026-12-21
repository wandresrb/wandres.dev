// Genérico explícito: F es un tipo concreto elegido en cada llamada.
fn aplica<F: Fn(i32) -> i32>(f: F, x: i32) -> i32 { f(x) }

// Azúcar impl Trait: idéntico, más breve.
fn aplica2(f: impl Fn(i32) -> i32, x: i32) -> i32 { f(x) }

let doble = |n| n * 2;
println!("{}", aplica(doble, 21)); // 42
