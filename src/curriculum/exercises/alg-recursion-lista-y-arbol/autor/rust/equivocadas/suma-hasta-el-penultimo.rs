// concepto: recursion
// error: no-evalua-el-caso-base

pub enum Arbol {
    Vacio,
    Nodo(Box<Arbol>, Box<Arbol>),
}

pub fn suma(a: &[i64], i: usize) -> i64 {
    if i + 1 >= a.len() {
        return 0;
    }
    a[i] + suma(a, i + 1)
}

pub fn mayor(a: &[i64], i: usize) -> i64 {
    if i == a.len() - 1 {
        return a[i];
    }
    a[i].max(mayor(a, i + 1))
}

pub fn altura(arbol: &Arbol) -> i64 {
    match arbol {
        Arbol::Vacio => 0,
        Arbol::Nodo(izq, der) => 1 + altura(izq).max(altura(der)),
    }
}
