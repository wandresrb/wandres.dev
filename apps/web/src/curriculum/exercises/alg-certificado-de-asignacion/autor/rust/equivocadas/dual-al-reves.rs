// concepto: programacion-lineal
// error: dual-en-direccion-contraria

pub enum Veredicto {
    Optimo,
    AsignacionInvalida,
    DualInvalido,
    NoCoincide,
}

pub fn certifica(costo: &[Vec<i64>], asignacion: &[usize], u: &[i64], v: &[i64]) -> Veredicto {
    let n = costo.len();
    let mut usada = vec![false; n];
    for &t in asignacion {
        if t >= n || usada[t] {
            return Veredicto::AsignacionInvalida;
        }
        usada[t] = true;
    }
    for i in 0..n {
        for j in 0..n {
            if u[i] + v[j] < costo[i][j] && i == asignacion[i] {
                return Veredicto::DualInvalido;
            }
        }
    }
    let primal: i64 = (0..n).map(|i| costo[i][asignacion[i]]).sum();
    let dual: i64 = u.iter().sum::<i64>() + v.iter().sum::<i64>();
    if primal == dual { Veredicto::Optimo } else { Veredicto::NoCoincide }
}
