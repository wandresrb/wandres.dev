fn main() {
    let formas: Vec<Box<dyn Forma>> = vec![
        Box::new(Circulo { radio: 1.0 }),
        Box::new(Rect { ancho: 2.0, alto: 3.0 }),
        Box::new(Circulo { radio: 0.5 }),
    ];

    let total: f64 = formas.iter().map(|f| f.area()).sum();
    for f in &formas {
        println!("{:<12} area = {:.3}", f.nombre(), f.area());
    }
    println!("area total = {total:.3}");
}
