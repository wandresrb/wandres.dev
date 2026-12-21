impl<T> Pila<T> {
    pub fn con_capacidad(cap: usize) -> Self {
        let datos = (0..cap).map(|_| MaybeUninit::uninit()).collect();
        Pila { datos, len: 0 } // len = 0: el rango inicializado esta vacio, cierto
    }
}
