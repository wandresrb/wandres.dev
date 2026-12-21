fn mayor_de<T>(lista: &[T]) -> &T {
    let mut mayor = &lista[0];
    for x in lista {
        if x > mayor {
            mayor = x;
        }
    }
    mayor
}

fn main() {
    let edades = [31, 17, 45, 22];
    let letras = ['q', 'z', 'a'];
    println!("{}", mayor_de(&edades));
    println!("{}", mayor_de(&letras));
}
