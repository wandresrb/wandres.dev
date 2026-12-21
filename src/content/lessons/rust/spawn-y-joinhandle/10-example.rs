use std::thread;

let builder = thread::Builder::new()
    .name("trabajador-io".to_string())   // aparece en panicos y depuradores
    .stack_size(4 * 1024 * 1024);        // 4 MiB en vez del defecto (~2 MiB)

let handle = builder
    .spawn(|| {
        let actual = thread::current();
        println!("soy {}", actual.name().unwrap_or("anonimo"));
    })
    .expect("el SO no pudo crear el hilo");   // spawn devuelve io::Result

handle.join().unwrap();
