//! Un árbol AVL: solo insertar.

type Enlace = Option<Box<Nodo>>;

pub struct Nodo {
    clave: i64,
    altura: i64,
    izq: Enlace,
    der: Enlace,
}

fn h(n: &Enlace) -> i64 {
    n.as_ref().map_or(-1, |n| n.altura)
}

fn actualizar(n: &mut Nodo) {
    n.altura = 1 + h(&n.izq).max(h(&n.der));
}

fn rotar_derecha(mut x: Box<Nodo>) -> Box<Nodo> {
    // Escribe aquí: sube el izquierdo; el subárbol del medio pasa a x
    todo!("escribe esta función")
}

fn rotar_izquierda(mut x: Box<Nodo>) -> Box<Nodo> {
    // Escribe aquí: el espejo
    todo!("escribe esta función")
}

fn balancear(mut n: Box<Nodo>) -> Box<Nodo> {
    // Escribe aquí: recalcula, y rota si el balance es 2 o −2
    todo!("escribe esta función")
}

fn poner(n: Enlace, x: i64, nuevo: &mut bool) -> Box<Nodo> {
    let Some(mut n) = n else {
        *nuevo = true;
        return Box::new(Nodo { clave: x, altura: 0, izq: None, der: None });
    };
    if x < n.clave {
        n.izq = Some(poner(n.izq.take(), x, nuevo));
    } else if x > n.clave {
        n.der = Some(poner(n.der.take(), x, nuevo));
    }
    balancear(n)
}

fn orden(n: &Enlace, out: &mut Vec<i64>) {
    if let Some(n) = n {
        orden(&n.izq, out);
        out.push(n.clave);
        orden(&n.der, out);
    }
}

fn revisa(n: &Enlace) -> Option<i64> {
    let Some(n) = n else { return Some(-1) };
    let (a, b) = (revisa(&n.izq)?, revisa(&n.der)?);
    ((a - b).abs() <= 1).then_some(1 + a.max(b))
}

#[derive(Default)]
pub struct Avl {
    raiz: Enlace,
}

impl Avl {
    pub fn insertar(&mut self, x: i64) -> bool {
        let mut nuevo = false;
        self.raiz = Some(poner(self.raiz.take(), x, &mut nuevo));
        nuevo
    }

    pub fn altura(&self) -> i64 {
        h(&self.raiz)
    }

    pub fn raiz(&self) -> Option<i64> {
        self.raiz.as_ref().map(|n| n.clave)
    }

    pub fn en_orden(&self) -> Vec<i64> {
        let mut out = Vec::new();
        orden(&self.raiz, &mut out);
        out
    }

    pub fn valido(&self) -> bool {
        revisa(&self.raiz).is_some()
    }
}
