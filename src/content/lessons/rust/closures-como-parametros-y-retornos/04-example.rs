// &dyn Fn: presta el closure a traves de un trait object.
fn aplica_dyn(f: &dyn Fn(i32) -> i32, x: i32) -> i32 { f(x) }

let doble = |n| n * 2;
println!("{}", aplica_dyn(&doble, 21)); // 42
