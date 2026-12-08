// concepto: borrado-con-sucesor
// error: sucesor-es-hijo-derecho

type Enlace = Option<Box<Nodo>>;

struct Nodo {
    clave: i64,
    izq: Enlace,
    der: Enlace,
}

#[derive(Default)]
pub struct Arbol {
    raiz: Enlace,
}

fn altura(n: &Enlace) -> i64 {
    n.as_ref().map_or(-1, |n| 1 + altura(&n.izq).max(altura(&n.der)))
}

fn orden(n: &Enlace, out: &mut Vec<i64>) {
    if let Some(n) = n {
        orden(&n.izq, out);
        out.push(n.clave);
        orden(&n.der, out);
    }
}

fn minimo(n: &Nodo) -> i64 {
    n.izq.as_ref().map_or(n.clave, |i| minimo(i))
}

fn quitar(n: Enlace, x: i64) -> Enlace {
    let mut n = n?;
    if x < n.clave {
        n.izq = quitar(n.izq.take(), x);
    } else if x > n.clave {
        n.der = quitar(n.der.take(), x);
    } else {
        match (n.izq.take(), n.der.take()) {
            (None, d) => return d,
            (i, None) => return i,
            (i, Some(d)) => {
                let s = d.clave;
                n.clave = s;
                n.izq = i;
                n.der = quitar(Some(d), s);
            }
        }
    }
    Some(n)
}

impl Arbol {
    pub fn contiene(&self, x: i64) -> bool {
        let mut n = &self.raiz;
        while let Some(a) = n {
            if x == a.clave {
                return true;
            }
            n = if x < a.clave { &a.izq } else { &a.der };
        }
        false
    }

    pub fn insertar(&mut self, x: i64) -> bool {
        let mut n = &mut self.raiz;
        while let Some(a) = n {
            if x == a.clave {
                return false;
            }
            n = if x < a.clave { &mut a.izq } else { &mut a.der };
        }
        *n = Some(Box::new(Nodo { clave: x, izq: None, der: None }));
        true
    }

    pub fn borrar(&mut self, x: i64) -> bool {
        if !self.contiene(x) {
            return false;
        }
        self.raiz = quitar(self.raiz.take(), x);
        true
    }

    pub fn en_orden(&self) -> Vec<i64> {
        let mut out = Vec::new();
        orden(&self.raiz, &mut out);
        out
    }

    pub fn altura(&self) -> i64 {
        altura(&self.raiz)
    }

    pub fn raiz(&self) -> Option<i64> {
        self.raiz.as_ref().map(|n| n.clave)
    }
}
