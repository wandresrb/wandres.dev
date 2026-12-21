struct Punto { x: i32, y: i32 }

let p = Punto { x: 1, y: 2 };
println!("{:?}", p);   // error: Punto no implementa Debug
