fn tragar(_s: String) {}

fn main() {
    let a = String::from("x");
    tragar(a);                 // move al pasar por valor a una función

    let b = String::from("y");
    let mut v = Vec::new();
    v.push(b);                 // move al insertar en un contenedor

    let c = String::from("z");
    let _d = match c {         // move al hacer match por valor
        s => s,
    };

    for palabra in vec![String::from("a"), String::from("b")] {
        println!("{palabra}"); // cada iteración mueve un elemento del Vec
    }
}
