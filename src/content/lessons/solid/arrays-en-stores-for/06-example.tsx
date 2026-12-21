// Quitar por posición: reemplazo estructural con referencia nueva
setEstado("items", (arr) => arr.filter((_, i) => i !== 1));

// Reordenar: For moverá las filas existentes en lugar de recrearlas
setEstado("items", (arr) => [arr[1], arr[0], ...arr.slice(2)]);
