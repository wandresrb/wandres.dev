// concepto: busqueda-en-cadenas
// error: borde-es-cualquier-repeticion

pub fn bordes(p: &str) -> Vec<usize> {
    let p = p.as_bytes();
    let mut f = vec![0; p.len()];
    let mut k = 0;
    for i in 1..p.len() {
        while k > 0 && p[i] != p[k] {
            k = f[k - 1];
        }
        if p[i] == p[k] {
            k += 1;
        }
        f[i] = if k == 0 && p[..i].contains(&p[i]) { 1 } else { k };
    }
    f
}

pub fn buscar(t: &str, p: &str) -> Vec<usize> {
    let f = bordes(p);
    let (t, p) = (t.as_bytes(), p.as_bytes());
    let mut posiciones = Vec::new();
    let mut j = 0;
    for i in 0..t.len() {
        while j > 0 && t[i] != p[j] {
            j = f[j - 1];
        }
        if t[i] == p[j] {
            j += 1;
        }
        if j == p.len() {
            posiciones.push(i + 1 - j);
            j = f[j - 1];
        }
    }
    posiciones
}
