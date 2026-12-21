fn consumir(valor: String) { println!("{valor}"); }

fn main() {
    let dato = String::from("caja");
    consumir(dato); // [!code highlight]
    // println!("{dato}"); // E0382: dato ya no es dueño

    let etiqueta = String::from("libro");
    let mut objetos = Vec::new();
    objetos.push(etiqueta); // [!code highlight]
    // println!("{etiqueta}"); // E0382: ahora vive en objetos
    println!("{objetos:?}");
}
