#[cfg(feature = "alloc")]
use alloc::vec::Vec;

/// Solo existe si hay asignador; el nucleo del crate no la necesita.
#[cfg(feature = "alloc")]
pub fn recolectar<I: Iterator<Item = u8>>(it: I) -> Vec<u8> {
    it.collect()
}

/// Esta version sin heap funciona en TODOS los destinos, hasta el mas humilde.
pub fn sumar<I: Iterator<Item = u8>>(it: I) -> u32 {
    it.map(u32::from).sum()
}
