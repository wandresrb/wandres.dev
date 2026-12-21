// Para pocos elementos, un Vec de pares suele batir a un HashMap.
struct MapaMini<K, V> {
    pares: Vec<(K, V)>,   // contiguo: cache-friendly
}

impl<K: PartialEq, V> MapaMini<K, V> {
    fn get(&self, clave: &K) -> Option<&V> {
        // Escaneo lineal O(n): rapidisimo para n pequeno, sin hashear.
        self.pares.iter().find(|(k, _)| k == clave).map(|(_, v)| v)
    }
}
