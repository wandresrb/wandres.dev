// Dos protocolos sobre el mismo parámetro
func clave<T: Hashable & CustomStringConvertible>(_ x: T) -> String {
    "\(x.hashValue)-\(x.description)"
}

// Restricción de superclase mas protocolo
func configurar<V: UIView & Identifiable>(_ vista: V) { /* ... */ }

// Varios parametros, cada uno con su contrato
func emparejar<K: Hashable, V: Equatable>(_ k: K, _ v: V) -> [K: V] {
    [k: v]
}
