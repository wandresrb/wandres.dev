fn ultimo_o_insertar(v: &mut Vec<i32>) -> &i32 {
    if let Some(x) = v.last() {   // nace el origen L0: préstamo compartido de `v`
        return x;                  // punto A: L0 vivo, se devuelve por este camino
    }                              // punto B: por aquí L0 ya está MUERTO
    v.push(0);                     // punto C: se pide &mut v; ningún origen vivo -> OK
    v.last().unwrap()
}
