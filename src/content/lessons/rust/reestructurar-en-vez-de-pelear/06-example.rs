fn indice_del_maximo(v: &[i32]) -> usize {
    let mut mejor = 0;
    for i in 1..v.len() {
        if v[i] > v[mejor] {
            mejor = i;
        }
    }
    mejor   // devolvemos una POSICIÓN, no una referencia
}

fn main() {
    let mut v = vec![3, 7, 2, 9, 4];
    let i = indice_del_maximo(&v); // el préstamo compartido termina aquí
    v[i] += 100;                   // OK: no hay ninguna referencia viva que estorbe
    println!("{v:?}");             // [3, 7, 2, 109, 4]
}
