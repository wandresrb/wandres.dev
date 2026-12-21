// Rust: inmutable por defecto; 'mut' es una decision explicita y visible.
let estado = vec![1, 2, 3];    // inmutable
let mut editable = estado;      // ownership movido; ahora se puede mutar
editable.push(4);
