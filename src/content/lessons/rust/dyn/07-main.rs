fn area_total(figuras: &[&dyn Area]) -> f64 {
    let mut total = 0.0;
    for f in figuras {
        total += f.area();
    }
    total
}

fn main() {
    let r = Rectangulo { ancho: 3.0, alto: 4.0 };
    let c = Circulo { radio: 1.0 };
    let plano: [&dyn Area; 2] = [&r, &c];
    println!("total: {:.2}", area_total(&plano));
}
