fn primer_par(v: &[i32]) -> Option<i32> {
    for &x in v {
        if x % 2 == 0 {
            return Some(x);   // encontrado
        }
    }
    None                      // recorrimos todo sin éxito
}

let a = primer_par(&[1, 3, 4, 7]);   // Some(4)
let b = primer_par(&[1, 3, 5]);      // None
