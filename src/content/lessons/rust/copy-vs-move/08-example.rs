#[derive(Copy, Clone)]
struct Punto { x: f64, y: f64 } // todos los campos son Copy → válido

// Esto NO compilaría: un campo String no es Copy, y arrastra un Drop.
// #[derive(Copy, Clone)]
// struct Etiqueta { texto: String }
