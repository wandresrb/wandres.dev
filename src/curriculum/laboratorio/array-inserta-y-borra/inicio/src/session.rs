//! Lo que el servidor le pide al programa: una operación por línea y una línea de salida por
//! operación. Este archivo es fijo.
//!
//! `load cap a b …` → `ok` (reemplaza el arreglo), `insert i v` → `true` o `false`, `remove i` → el
//! valor o `-`, `slice` → los valores separados por un espacio, `len` → el tamaño, `traza si|no` → `ok`
//! y `medir inicio|medio|final|nada n` → `ok` (inserta `n` valores sin traza ni salida).
//!
//! Con la traza encendida, stderr lleva una línea por evento: `@inicio cap v…`, `@op línea`,
//! `@leer i v`, `@escribir i v`, `@fuera …` y `@fin salida`. La salida estándar nunca lleva traza.

use std::hint::black_box;

use crate::Arreglo;

pub struct Session {
    arreglo: Arreglo,
    traza: bool,
}

impl Default for Session {
    fn default() -> Self {
        Self { arreglo: Arreglo::new(0), traza: false }
    }
}

impl Session {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn step(&mut self, line: &str) -> String {
        let mut words = line.split_whitespace();
        let first = words.next();
        let rest: Vec<&str> = words.collect();
        match first {
            Some("load") => return self.load(&rest),
            Some("traza") => return self.traza(&rest),
            Some("medir") => return Self::medir(&rest),
            _ => {}
        }
        if self.traza {
            eprintln!("@op {line}");
        }
        let salida = self.operar(first, &rest);
        if self.traza {
            eprintln!("@fin {salida}");
        }
        salida
    }

    fn operar(&mut self, name: Option<&str>, args: &[&str]) -> String {
        match (name, args) {
            (Some("insert"), [i, v]) => match (i.parse::<usize>(), v.parse::<i32>()) {
                (Ok(i), Ok(v)) => self.arreglo.insert(i, v).to_string(),
                _ => "error".to_owned(),
            },
            (Some("remove"), [i]) => match i.parse::<usize>() {
                Ok(i) => self.arreglo.remove(i).map_or("-".to_owned(), |v| v.to_string()),
                Err(_) => "error".to_owned(),
            },
            (Some("slice"), []) => {
                let valores: Vec<String> = self.arreglo.slice().iter().map(i32::to_string).collect();
                valores.join(" ")
            }
            (Some("len"), []) => self.arreglo.len().to_string(),
            _ => "error".to_owned(),
        }
    }

    fn load(&mut self, args: &[&str]) -> String {
        let Some((cap, values)) = args.split_first() else { return "error".to_owned() };
        let Ok(cap) = cap.parse::<usize>() else { return "error".to_owned() };
        let Ok(values) = values.iter().map(|v| v.parse::<i32>()).collect::<Result<Vec<_>, _>>() else {
            return "error".to_owned();
        };
        if values.len() > cap {
            return "error".to_owned();
        }
        self.arreglo = Arreglo::cargar(cap, &values);
        self.aplicar_traza();
        "ok".to_owned()
    }

    fn traza(&mut self, args: &[&str]) -> String {
        match args {
            ["si"] => self.traza = true,
            ["no"] => self.traza = false,
            _ => return "error".to_owned(),
        }
        self.aplicar_traza();
        "ok".to_owned()
    }

    /// Pone la traza en las celdas y, si está encendida, anuncia el estado en que empieza.
    fn aplicar_traza(&mut self) {
        self.arreglo.celdas.poner_traza(false);
        if self.traza {
            let capacidad = self.arreglo.celdas.capacidad();
            let valores: String = self.arreglo.slice().iter().map(|v| format!(" {v}")).collect();
            eprintln!("@inicio {capacidad}{valores}");
        }
        self.arreglo.celdas.poner_traza(self.traza);
    }

    /// Inserta `n` valores en un arreglo nuevo, sin traza, para medir cuánto cuesta desplazar.
    fn medir(args: &[&str]) -> String {
        let [donde, n] = args else { return "error".to_owned() };
        let Ok(n) = n.parse::<usize>() else { return "error".to_owned() };
        let mut arreglo = Arreglo::new(n);
        match *donde {
            "nada" => {}
            "inicio" => (0..n).for_each(|k| _ = arreglo.insert(0, k as i32)),
            "medio" => (0..n).for_each(|k| _ = arreglo.insert(arreglo.len() / 2, k as i32)),
            "final" => (0..n).for_each(|k| _ = arreglo.insert(arreglo.len(), k as i32)),
            _ => return "error".to_owned(),
        }
        black_box(&arreglo);
        "ok".to_owned()
    }
}
