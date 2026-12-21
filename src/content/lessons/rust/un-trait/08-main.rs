fn main() {
    let r = Rectangulo { ancho: 3.0, alto: 4.0 };
    let c = Circulo { radio: 1.0 };
    println!("{}", informe(&r));
    println!("{}", informe(&c));
}
