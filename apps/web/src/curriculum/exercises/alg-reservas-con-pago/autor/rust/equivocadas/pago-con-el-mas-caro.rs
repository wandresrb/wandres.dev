// concepto: elegir-estrategia
// error: lo-voraz-siempre-es-optimo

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

pub fn mas_pago(pedidos: &[(i32, i32, i32)]) -> i64 { if !pedidos.is_empty() { let mut o = pedidos.to_vec(); o.sort_by_key(|p| -p.2); let mut e: Vec<(i32, i32)> = Vec::new(); let mut t = 0i64; for (i, f, p) in o { if e.iter().all(|x| f <= x.0 || x.1 <= i) { t += p as i64; e.push((i, f)); } } return t; }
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

pub fn triangulo(filas: &[Vec<i32>]) -> i64 {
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
