let mut cuenta = 0;
let mut incrementa = || cuenta += 1;    // captura &mut cuenta
incrementa();
incrementa();
println!("{cuenta}");                    // 2
