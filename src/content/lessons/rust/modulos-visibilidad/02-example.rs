mod geometria {
    pub struct Punto {
        pub x: f64,
        pub y: f64,
    }
    pub fn origen() -> Punto {
        Punto { x: 0.0, y: 0.0 }
    }
}

fn main() {
    let p = geometria::origen();      // ruta: modulo::elemento
    println!("{} {}", p.x, p.y);
}
