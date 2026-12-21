use buscador::Indice;

fn main() {
    let mut indice = Indice::nuevo();
    indice.agregar("El gato duerme.");
    indice.agregar("Un perro y un gato.");
    indice.agregar("Nadie duerme aquí.");
    println!("gato: {:?}", indice.buscar("gato"));
    println!("duerme: {:?}", indice.buscar("Duerme"));
}
