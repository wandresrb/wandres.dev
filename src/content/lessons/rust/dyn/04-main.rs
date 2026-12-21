fn main() {
    let plano = [
        Rectangulo { ancho: 3.0, alto: 4.0 },
        Circulo { radio: 1.0 },
    ];
    println!("{:.2}", area_total(&plano));
}
