fn ultimo_o_insertar(v: &mut Vec<i32>) -> &i32 {
    if let Some(x) = v.last() {   // préstamo de `v` para obtener `x`
        return x;                  // ...que solo se usa en ESTE camino
    }
    v.push(0);                     // ERROR bajo NLL: cree que el préstamo sigue vivo
    v.last().unwrap()
}
