struct Bolsa { articulos: Vec<String> }

impl Coleccion for Bolsa {
    fn longitud(&self) -> usize { self.articulos.len() }
    // esta_vacia y describir llegan gratis
}

fn main() {
    let b = Bolsa { articulos: vec![String::from("pan"), String::from("sal")] };
    println!("{}", b.describir());   // 2 elementos
    println!("{}", b.esta_vacia());  // false
}
