// Singleton: un unico mundo, mutable desde cualquier sitio
Analytics.shared.endpoint = .falso     // afecta a todo el proceso, para siempre

// Contenedor por ambito: un mundo por clausura, restaurado al salir
withDependencies { $0.analytics = .falso } operation: { /* ... */ }
// fuera de aqui, analytics vuelve a ser lo que era
