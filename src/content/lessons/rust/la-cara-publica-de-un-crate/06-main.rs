use buscador::Indice;

fn main() {
    let mut indice = Indice::nuevo();
    indice.agregar("El gato duerme.");
    println!("{}", indice.lineas.len());
}
