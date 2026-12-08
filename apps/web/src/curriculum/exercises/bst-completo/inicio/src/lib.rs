//! Un árbol binario de búsqueda.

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
    // Escribe aquí: izquierda, nodo, derecha
    todo!("escribe esta función")
}

fn minimo(n: &Nodo) -> i64 {
    // Escribe aquí: a la izquierda hasta el final
    todo!("escribe esta función")
}

fn quitar(n: Enlace, x: i64) -> Enlace {
    // Escribe aquí: tres casos; con dos hijos, el sucesor
    todo!("escribe esta función")
}

impl Arbol {
    pub fn contiene(&self, x: i64) -> bool {
        // Escribe aquí: baja por un solo camino
        todo!("escribe esta función")
    }

    pub fn insertar(&mut self, x: i64) -> bool {
        // Escribe aquí: baja hasta un enlace vacío
        todo!("escribe esta función")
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
