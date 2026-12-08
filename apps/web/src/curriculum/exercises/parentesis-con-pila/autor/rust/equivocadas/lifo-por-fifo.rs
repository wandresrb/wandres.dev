// concepto: pila
// error: lifo-por-fifo

#[derive(Default)]
pub struct Pila {
    datos: Vec<i64>,
}

impl Pila {
    pub fn push(&mut self, x: i64) {
        self.datos.push(x);
    }

    pub fn pop(&mut self) -> Option<i64> {
        if self.datos.is_empty() { None } else { Some(self.datos.remove(0)) }
    }

    pub fn tope(&self) -> Option<i64> {
        self.datos.last().copied()
    }

    pub fn len(&self) -> usize {
        self.datos.len()
    }
}

pub fn equilibrado(texto: &str) -> bool {
    let mut p = Pila::default();
    for c in texto.chars() {
        match c {
            '(' | '[' | '{' => p.push(c as i64),
            ')' | ']' | '}' => {
                let abre = match c {
                    ')' => '(',
                    ']' => '[',
                    _ => '{',
                };
                if p.pop() != Some(abre as i64) {
                    return false;
                }
            }
            _ => {}
        }
    }
    p.len() == 0
}
