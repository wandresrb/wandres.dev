trait Forma {
    fn area(&self) -> f64;
    fn nombre(&self) -> &str;
}

struct Circulo { radio: f64 }
struct Rect { ancho: f64, alto: f64 }

impl Forma for Circulo {
    fn area(&self) -> f64 { std::f64::consts::PI * self.radio * self.radio }
    fn nombre(&self) -> &str { "circulo" }
}
impl Forma for Rect {
    fn area(&self) -> f64 { self.ancho * self.alto }
    fn nombre(&self) -> &str { "rectangulo" }
}

let forma: Box<dyn Forma> = Box::new(Circulo { radio: 1.0 });
println!("{}: {:.3}", forma.nombre(), forma.area());
