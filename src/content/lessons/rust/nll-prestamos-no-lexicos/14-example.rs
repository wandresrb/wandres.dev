fn ultimo_o_insertar(v: &mut Vec<i32>) -> &i32 {
    if let Some(x) = v.last() {   // préstamo compartido de `v`
        return x;                  // solo se usa en ESTE camino
    }
    v.push(0);   // ERROR bajo NLL: cree que el préstamo de `last` sigue vivo aquí
    v.last().unwrap()
}
