// concepto: modelo-externo
// error: mezcla-de-dos-en-disco

pub struct Resultado {
    pub corridas: usize,
    pub pasadas: usize,
    pub transferencias: usize,
    pub ordenado: Vec<i64>,
}

fn mezclar(grupo: &[Vec<i64>]) -> Vec<i64> {
    let mut pos = vec![0; grupo.len()];
    let mut salida = Vec::new();
    loop {
        let mut mejor: Option<usize> = None;
        for (i, c) in grupo.iter().enumerate() {
            if pos[i] < c.len() && mejor.is_none_or(|j| c[pos[i]] < grupo[j][pos[j]]) {
                mejor = Some(i);
            }
        }
        let Some(i) = mejor else { return salida };
        salida.push(grupo[i][pos[i]]);
        pos[i] += 1;
    }
}

pub fn ordenar_externo(valores: &[i64], m: usize, b: usize) -> Resultado {
    if valores.is_empty() {
        return Resultado { corridas: 0, pasadas: 0, transferencias: 0, ordenado: Vec::new() };
    }
    let mut corridas: Vec<Vec<i64>> = valores
        .chunks(m)
        .map(|c| {
            let mut c = c.to_vec();
            c.sort();
            c
        })
        .collect();
    let iniciales = corridas.len();
    let k = m / b - 1;
    let mut pasadas = 0;
    while corridas.len() > 1 {
        let resto = corridas.len() % k; let mut nuevas: Vec<Vec<i64>> = corridas.chunks(k).map(mezclar).collect(); if resto == 1 && corridas.len() > 1 { let ultima = nuevas.pop().unwrap(); let previa = nuevas.pop().unwrap(); nuevas.push(mezclar(&[previa, ultima])); } corridas = nuevas;
        pasadas += 1;
    }
    let bloques = valores.len().div_ceil(b);
    Resultado {
        corridas: iniciales,
        pasadas,
        transferencias: 2 * bloques * (1 + pasadas),
        ordenado: corridas.pop().unwrap(),
    }
}
