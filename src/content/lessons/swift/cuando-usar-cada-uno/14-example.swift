// El tipo es fijo por instancia: parametrízalo
struct Marco<F: Figura> { let contenido: F }

// El tipo varia: encájalo
struct MarcoDinamico { var contenido: any Figura }
