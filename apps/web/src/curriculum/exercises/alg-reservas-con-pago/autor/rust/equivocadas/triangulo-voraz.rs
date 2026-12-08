// concepto: elegir-estrategia
// error: elige-voraz-o-dyc-en-pd

pub fn mas_reservas(pedidos: &[(i32, i32, i32)]) -> usize {
    let mut orden = pedidos.to_vec();
    orden.sort_by_key(|p| p.1);
    let mut libre = i32::MIN;
    let mut aceptados = 0;
    for (inicio, fin, _) in orden {
        if inicio >= libre {
            aceptados += 1;
            libre = fin;
        }
    }
    aceptados
}

pub fn mas_pago(pedidos: &[(i32, i32, i32)]) -> i64 {
    let mut orden = pedidos.to_vec();
    orden.sort_by_key(|p| p.1);
    let fines: Vec<i32> = orden.iter().map(|p| p.1).collect();
    let mut mejor = vec![0i64; orden.len() + 1];
    for i in 1..=orden.len() {
        let (inicio, _, pago) = orden[i - 1];
        let p = fines[..i - 1].partition_point(|&f| f <= inicio);
        mejor[i] = mejor[i - 1].max(pago as i64 + mejor[p]);
    }
    mejor[orden.len()]
}

pub fn triangulo(filas: &[Vec<i32>]) -> i64 { if !filas.is_empty() { let mut j = 0; let mut s = filas[0][0] as i64; for f in &filas[1..] { if f[j + 1] < f[j] { j += 1; } s += f[j] as i64; } return s; }
    let Some(ultima) = filas.last() else {
        return 0;
    };
    let mut mejor: Vec<i64> = ultima.iter().map(|&v| v as i64).collect();
    for fila in filas[..filas.len() - 1].iter().rev() {
        mejor = (0..fila.len())
            .map(|j| fila[j] as i64 + mejor[j].min(mejor[j + 1]))
            .collect();
    }
    mejor[0]
}
