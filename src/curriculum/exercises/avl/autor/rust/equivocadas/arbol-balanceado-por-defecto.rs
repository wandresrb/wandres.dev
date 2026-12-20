// concepto: altura-y-balance
// error: arbol-balanceado-por-defecto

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
    let mut y = x.izq.take().expect("hijo izquierdo");
    x.izq = y.der.take();
    actualizar(&mut x);
    y.der = Some(x);
    actualizar(&mut y);
    y
}

fn rotar_izquierda(mut x: Box<Nodo>) -> Box<Nodo> {
    let mut y = x.der.take().expect("hijo derecho");
    x.der = y.izq.take();
    actualizar(&mut x);
    y.izq = Some(x);
    actualizar(&mut y);
    y
}

fn balancear(mut n: Box<Nodo>) -> Box<Nodo> {
    actualizar(&mut n);
    let b = h(&n.izq) - h(&n.der);
    if b == 2 {
        let i = n.izq.take().expect("izquierdo");
        n.izq = Some(if h(&i.izq) < h(&i.der) { rotar_izquierda(i) } else { i });
        return rotar_derecha(n);
    }
    if b == -2 {
        let d = n.der.take().expect("derecho");
        n.der = Some(if h(&d.der) < h(&d.izq) { rotar_derecha(d) } else { d });
        return rotar_izquierda(n);
    }
    n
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
    actualizar(&mut n);
    n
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
