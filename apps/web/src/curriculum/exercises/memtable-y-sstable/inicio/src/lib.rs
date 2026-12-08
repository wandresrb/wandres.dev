//! Un árbol LSM en memoria.

use std::collections::BTreeMap;

type Sst = Vec<(i64, Option<i64>)>;

#[derive(Default)]
pub struct Lsm {
    memtable: BTreeMap<i64, Option<i64>>,
    sst: Vec<Sst>, // la más nueva primero
}

impl Lsm {
    fn escribir(&mut self, k: i64, v: Option<i64>) {
        // Escribe aquí: memtable; con 4 entradas, vuelca
        todo!("escribe esta función")
    }

    pub fn poner(&mut self, k: i64, v: i64) {
        self.escribir(k, Some(v));
    }

    pub fn borrar(&mut self, k: i64) {
        self.escribir(k, None);
    }

    pub fn volcar(&mut self) {
        // Escribe aquí: la memtable pasa a ser la SSTable más nueva
        todo!("escribe esta función")
    }

    /// (sitios mirados, resultado): `None` si no aparece; `Some(None)` si es una lápida.
    fn buscar(&self, k: i64) -> (usize, Option<Option<i64>>) {
        // Escribe aquí: de lo más nuevo a lo más viejo
        todo!("escribe esta función")
    }

    pub fn leer(&self, k: i64) -> Option<i64> {
        self.buscar(k).1.flatten()
    }

    pub fn sitios(&self, k: i64) -> usize {
        self.buscar(k).0
    }

    pub fn compactar(&mut self) {
        // Escribe aquí: vuelca y mezcla: gana lo más nuevo, sin lápidas
        todo!("escribe esta función")
    }

    pub fn sstables(&self) -> usize {
        self.sst.len()
    }
}
