let s = String::from("dato");
let r1 = &s;
let r2 = r1;             // COPIA de la referencia, no del String
println!("{r1} y {r2}"); // ambas referencias válidas a la vez
