// concepto: mezcla-de-k-listas
// error: el-heap-guarda-todos-los-elementos

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub struct Mezcla {
    listas: Vec<Vec<i32>>,
    heap: BinaryHeap<Reverse<(i32, usize, usize)>>,
}

impl Mezcla {
    pub fn nueva(listas: Vec<Vec<i32>>) -> Self {
        let mut heap = BinaryHeap::new();
        for (l, lista) in listas.iter().enumerate() {
            for (p, &v) in lista.iter().enumerate() {
                heap.push(Reverse((v, l, p + lista.len())));
            }
        }
        Self { listas, heap }
    }

    pub fn paso(&mut self) -> Option<i32> {
        let Reverse((v, l, p)) = self.heap.pop()?;
        if let Some(&s) = self.listas[l].get(p + 1) {
            self.heap.push(Reverse((s, l, p + 1)));
        }
        Some(v)
    }

    pub fn cabezas(&self) -> Vec<i32> {
        let mut c: Vec<i32> = self.heap.iter().map(|Reverse((v, _, _))| *v).collect();
        c.sort();
        c
    }
}
