fn main() {
    let r = Rectangulo { ancho: 3.0, alto: 4.5 };
    println!("{}", r);
    let etiqueta = format!("mesa de {r}");
    println!("{etiqueta}");
}
