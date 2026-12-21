// concepto: mezcla-de-k-listas
// error: mezcla-de-k-listas-es-k-mezclas-de-dos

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
            if let Some(&v) = lista.first() {
                heap.push(Reverse((v, l, 0)));
            }
        }
        Self { listas, heap }
    }

    pub fn paso(&mut self) -> Option<i32> {
        let Reverse((v, l, p)) = self.heap.pop()?;
        let otra = (l + 1) % self.listas.len(); if let Some(&s) = self.listas[otra].get(p + 1) {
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
