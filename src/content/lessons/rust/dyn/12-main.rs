fn main() {
    let r = Rectangulo { ancho: 3.0, alto: 4.0 };
    let c = Circulo { radio: 1.0 };
    let plano: [&dyn Area; 2] = [&r, &c];
    println!("total: {:.2}", area_total(&plano));
    println!("&Rectangulo: {} bytes", size_of::<&Rectangulo>());
    println!("&dyn Area:   {} bytes", size_of::<&dyn Area>());
}
