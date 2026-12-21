use std::str::FromStr;

struct Punto { x: i32, y: i32 }

impl FromStr for Punto {
    type Err = String;
    fn from_str(s: &str) -> Result<Punto, String> {
        let (a, b) = s.split_once(',').ok_or("falta la coma")?;
        let x = a.trim().parse().map_err(|_| "x inválida")?;
        let y = b.trim().parse().map_err(|_| "y inválida")?;
        Ok(Punto { x, y })
    }
}

let p: Punto = "3, 4".parse().unwrap(); // usa tu from_str: misma sintaxis que un número
