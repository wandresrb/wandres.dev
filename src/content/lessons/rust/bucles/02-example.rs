let mut intentos = 0;
let resultado = loop {
    intentos += 1;
    if intentos == 10 {
        break intentos * 2; // sale del loop y devuelve 20
    }
};
println!("{resultado}"); // 20
