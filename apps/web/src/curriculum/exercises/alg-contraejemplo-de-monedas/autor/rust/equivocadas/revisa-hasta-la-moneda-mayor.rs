// concepto: contraejemplo-voraz
// error: convencido-ante-el-contraejemplo

pub fn voraz(monedas: &[u32], c: u32) -> u32 {
    let mut orden = monedas.to_vec();
    orden.sort_unstable_by(|a, b| b.cmp(a));
    let mut resto = c;
    let mut usadas = 0;
    for m in orden {
        usadas += resto / m;
        resto %= m;
    }
    usadas
}

fn tabla(monedas: &[u32], limite: u32) -> Vec<u32> {
    let mut mejor = vec![0; limite as usize + 1];
    for i in 1..=limite {
        mejor[i as usize] = monedas
            .iter()
            .filter(|&&m| m <= i)
            .map(|&m| mejor[(i - m) as usize] + 1)
            .min()
            .unwrap();
    }
    mejor
}

pub fn optimo(monedas: &[u32], c: u32) -> u32 {
    tabla(monedas, c)[c as usize]
}

pub fn primer_fallo(monedas: &[u32], limite: u32) -> Option<u32> {
    let mejor = tabla(monedas, limite);
    let tope = limite.min(*monedas.iter().max().unwrap()); (1..=tope).find(|&c| voraz(monedas, c) != mejor[c as usize])
}
