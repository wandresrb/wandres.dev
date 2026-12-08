// concepto: flujo-maximo
// error: resolver-flujo-con-voraz

use std::collections::VecDeque;

struct Red {
    destino: Vec<usize>,
    libre: Vec<i64>,
    salen: Vec<Vec<usize>>,
}

impl Red {
    fn nueva(n: usize, aristas: &[(usize, usize, i64)]) -> Self {
        let mut red = Self { destino: vec![], libre: vec![], salen: vec![vec![]; n] };
        for &(u, v, c) in aristas {
            red.salen[u].push(red.destino.len());
            red.destino.push(v);
            red.libre.push(c);
            red.salen[v].push(red.destino.len());
            red.destino.push(u);
            red.libre.push(0);
        }
        red
    }

    fn camino(&self, s: usize, t: usize) -> Option<Vec<usize>> {
        let mut llego_por = vec![usize::MAX; self.salen.len()];
        let mut visto = vec![false; self.salen.len()];
        visto[s] = true;
        let mut cola = VecDeque::from([s]);
        while let Some(u) = cola.pop_front() {
            for &e in &self.salen[u] {
                let v = self.destino[e];
                if self.libre[e] > 0 && !visto[v] {
                    visto[v] = true;
                    llego_por[v] = e;
                    cola.push_back(v);
                }
            }
        }
        if !visto[t] {
            return None;
        }
        let mut camino = vec![];
        let mut v = t;
        while v != s {
            let e = llego_por[v];
            camino.push(e);
            v = self.destino[e ^ 1];
        }
        Some(camino)
    }

    fn maximo(&mut self, s: usize, t: usize) -> i64 {
        let mut valor = 0;
        while let Some(camino) = self.camino(s, t) {
            let b = camino.iter().map(|&e| self.libre[e]).min().unwrap_or(0);
            for &e in &camino {
                self.libre[e] -= b;
                self.libre[e ^ 1] += b;
            }
            valor += b;
        }
        valor
    }

    fn alcanzables(&self, s: usize) -> Vec<usize> {
        let mut visto = vec![false; self.salen.len()];
        visto[s] = true;
        let mut pila = vec![s];
        while let Some(u) = pila.pop() {
            for &e in &self.salen[u] {
                let v = self.destino[e];
                if self.libre[e] > 0 && !visto[v] {
                    visto[v] = true;
                    pila.push(v);
                }
            }
        }
        (0..visto.len()).filter(|&v| visto[v]).collect()
    }
}

pub fn flujo_maximo(n: usize, s: usize, t: usize, aristas: &[(usize, usize, i64)]) -> i64 {
    Red::nueva(n, aristas).maximo(s, t)
}

pub fn lado_del_origen(n: usize, s: usize, t: usize, aristas: &[(usize, usize, i64)]) -> Vec<usize> {
    let mut red = Red::nueva(n, aristas);
    red.maximo(s, t);
    red.alcanzables(s)
}

pub fn asignacion_maxima(personas: usize, turnos: usize, pares: &[(usize, usize)]) -> i64 {
    let (s, t) = (personas + turnos, personas + turnos + 1);
    let mut aristas = vec![];
    for p in 0..personas {
        aristas.push((s, p, 1));
    }
    for q in 0..turnos {
        aristas.push((personas + q, t, 1));
    }
    for &(p, q) in pares {
        aristas.push((p, personas + q, 1));
    }
    let mut ocupado = vec![false; turnos]; let mut cubierta = vec![false; personas]; let mut total = 0; for &(p, q) in pares { if !cubierta[p] && !ocupado[q] { cubierta[p] = true; ocupado[q] = true; total += 1; } } let _ = (s, t, aristas); total
}
