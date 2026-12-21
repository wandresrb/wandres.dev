struct NoVacio(Vec<i32>);          // invariante: nunca esta vacio

fn primero(v: &NoVacio) -> i32 {   // no hay caso vacio que manejar
    v.0[0]                         // seguro: el tipo garantiza un elemento
}
