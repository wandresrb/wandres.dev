// concepto: arbol-lsm
// error: lsm-lee-la-mas-vieja

use std::collections::BTreeMap;

type Sst = Vec<(i64, Option<i64>)>;

#[derive(Default)]
pub struct Lsm {
    memtable: BTreeMap<i64, Option<i64>>,
    sst: Vec<Sst>,
}

impl Lsm {
    fn escribir(&mut self, k: i64, v: Option<i64>) {
        self.memtable.insert(k, v);
        if self.memtable.len() == 4 {
            self.volcar();
        }
    }

    pub fn poner(&mut self, k: i64, v: i64) {
        self.escribir(k, Some(v));
    }

    pub fn borrar(&mut self, k: i64) {
        self.escribir(k, None);
    }

    pub fn volcar(&mut self) {
        if self.memtable.is_empty() {
            return;
        }
        let sst: Sst = std::mem::take(&mut self.memtable).into_iter().collect();
        self.sst.insert(0, sst);
    }

    fn buscar(&self, k: i64) -> (usize, Option<Option<i64>>) {
        if let Some(v) = self.memtable.get(&k) {
            return (1, Some(*v));
        }
        for (i, s) in self.sst.iter().rev().enumerate() {
            if let Ok(p) = s.binary_search_by_key(&k, |e| e.0) {
                return (i + 2, Some(s[p].1));
            }
        }
        (self.sst.len() + 1, None)
    }

    pub fn leer(&self, k: i64) -> Option<i64> {
        self.buscar(k).1.flatten()
    }

    pub fn sitios(&self, k: i64) -> usize {
        self.buscar(k).0
    }

    pub fn compactar(&mut self) {
        self.volcar();
        let mut todo: BTreeMap<i64, Option<i64>> = BTreeMap::new();
        for s in self.sst.iter().rev() {
            todo.extend(s.iter().copied());
        }
        let vivas: Sst = todo.into_iter().filter(|e| e.1.is_some()).collect();
        self.sst.clear();
        if !vivas.is_empty() {
            self.sst.push(vivas);
        }
    }

    pub fn sstables(&self) -> usize {
        self.sst.len()
    }
}
