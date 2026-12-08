// concepto: busqueda-en-cadenas
// error: una-busqueda-binaria-cuenta-todas

pub fn construir(t: &str) -> Vec<usize> {
    let s = t.as_bytes();
    let n = s.len();
    let mut rango: Vec<i64> = s.iter().map(|&c| c as i64).collect();
    let mut orden: Vec<usize> = (0..n).collect();
    let mut k = 1;
    while n > 0 {
        let clave = |i: usize, r: &[i64]| (r[i], if i + k < n { r[i + k] } else { -1 });
        orden.sort_by_key(|&i| clave(i, &rango));
        let mut nuevo = vec![0; n];
        for x in 1..n {
            let salto = clave(orden[x], &rango) != clave(orden[x - 1], &rango);
            nuevo[orden[x]] = nuevo[orden[x - 1]] + i64::from(salto);
        }
        rango = nuevo;
        if rango[orden[n - 1]] == n as i64 - 1 {
            break;
        }
        k *= 2;
    }
    orden
}

pub fn contar(t: &str, arreglo: &[usize], p: &str) -> usize {
    let (s, p) = (t.as_bytes(), p.as_bytes());
    let corte = |i: usize| &s[i..(i + p.len()).min(s.len())];
    let desde = arreglo.partition_point(|&i| corte(i) < p);
    let hasta = arreglo.partition_point(|&i| corte(i) <= p);
    (hasta - desde).min(1)
}
