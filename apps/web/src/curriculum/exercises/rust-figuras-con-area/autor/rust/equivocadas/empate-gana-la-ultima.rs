// concepto: rust-dyn-trait
use std::f64::consts::PI;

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
        PI * self.radio * self.radio
    }
}

impl Area for Rectangulo {
    fn area(&self) -> f64 {
        self.ancho * self.alto
    }
}

impl Area for Triangulo {
    fn area(&self) -> f64 {
        let s = (self.a + self.b + self.c) / 2.0;
        (s * (s - self.a) * (s - self.b) * (s - self.c)).sqrt()
    }
}

pub fn area_total<T: Area>(figuras: &[T]) -> f64 {
    let mut total = 0.0;
    for f in figuras {
        total += f.area();
    }
    total
}

pub fn area_mixta(figuras: &[Box<dyn Area>]) -> f64 {
    let mut total = 0.0;
    for f in figuras {
        total += f.area();
    }
    total
}

fn medida(texto: Option<&str>) -> Result<f64, String> {
    let texto = texto.ok_or(String::from("faltan medidas"))?;
    let n: f64 = texto
        .parse()
        .map_err(|_| format!("no es un número: {texto}"))?;
    if n > 0.0 {
        Ok(n)
    } else {
        Err(format!("la medida tiene que ser positiva: {texto}"))
    }
}

pub fn leer(linea: &str) -> Result<Box<dyn Area>, String> {
    let mut partes = linea.split_whitespace();
    let nombre = partes.next().unwrap_or("");
    let figura: Box<dyn Area> = match nombre {
        "circulo" => Box::new(Circulo {
            radio: medida(partes.next())?,
        }),
        "rectangulo" => Box::new(Rectangulo {
            ancho: medida(partes.next())?,
            alto: medida(partes.next())?,
        }),
        "triangulo" => {
            let a = medida(partes.next())?;
            let b = medida(partes.next())?;
            let c = medida(partes.next())?;
            if a + b <= c || a + c <= b || b + c <= a {
                return Err(format!("esos lados no cierran un triángulo: {linea}"));
            }
            Box::new(Triangulo { a, b, c })
        }
        otro => return Err(format!("figura desconocida: {otro}")),
    };
    if partes.next().is_some() {
        return Err(format!("sobran medidas: {linea}"));
    }
    Ok(figura)
}

pub fn la_mayor(figuras: &[Box<dyn Area>]) -> Option<usize> {
    let mut mejor: Option<usize> = None;
    for (i, f) in figuras.iter().enumerate() {
        match mejor {
            Some(j) if figuras[j].area() > f.area() => {}
            _ => mejor = Some(i),
        }
    }
    mejor
}
