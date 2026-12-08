pub trait Area {
    fn area(&self) -> f64;
}

pub struct Circulo {
    pub radio: f64,
}

pub struct Rectangulo {
    pub ancho: f64,
    pub alto: f64,
}

pub struct Triangulo {
    pub a: f64,
    pub b: f64,
    pub c: f64,
}

impl Area for Circulo {
    fn area(&self) -> f64 {
        todo!()
    }
}

impl Area for Rectangulo {
    fn area(&self) -> f64 {
        todo!()
    }
}

impl Area for Triangulo {
    fn area(&self) -> f64 {
        todo!()
    }
}

pub fn area_total<T: Area>(figuras: &[T]) -> f64 {
    todo!()
}

pub fn area_mixta(figuras: &[Box<dyn Area>]) -> f64 {
    todo!()
}

pub fn leer(linea: &str) -> Result<Box<dyn Area>, String> {
    todo!()
}

pub fn la_mayor(figuras: &[Box<dyn Area>]) -> Option<usize> {
    todo!()
}
