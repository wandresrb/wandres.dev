//! Tres funciones recursivas: sin bucles y sin estado fuera de la llamada.

pub enum Arbol {
    Vacio,
    Nodo(Box<Arbol>, Box<Arbol>),
}

/// La suma desde `a[i]` hasta el final.
pub fn suma(a: &[i64], i: usize) -> i64 {
    // Caso base: no quedan valores. Paso: a[i] más la suma de lo que sigue.
    let _ = (a, i);
    0
}

/// El mayor valor desde `a[i]` hasta el final. `i < a.len()`.
pub fn mayor(a: &[i64], i: usize) -> i64 {
    // ¿Cuál es la entrada más pequeña y qué debe devolver?
    a[i]
}

/// La altura en niveles: el árbol vacío tiene 0.
pub fn altura(arbol: &Arbol) -> i64 {
    match arbol {
        Arbol::Vacio => 0,
        Arbol::Nodo(_izq, _der) => 1,
    }
}
