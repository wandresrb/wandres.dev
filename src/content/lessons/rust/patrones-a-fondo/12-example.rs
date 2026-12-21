struct Config { host: String, port: u16, timeout: u32, reintentos: u8 }

let cfg = Config { host: "localhost".into(), port: 8080, timeout: 30, reintentos: 3 };

// solo me interesa el puerto; el resto, ignorado con ..
let Config { port, .. } = &cfg;
println!("puerto {port}");

// en tuplas y slices: primero y ultimo, ignorando el centro
let numeros = [1, 2, 3, 4, 5];
match numeros {
    [primero, .., ultimo] => println!("bordes: {primero} y {ultimo}"),
}
