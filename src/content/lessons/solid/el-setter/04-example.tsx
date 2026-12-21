// Fragil: lee count() una vez y suma sobre esa foto
setCount(count() + 1);
setCount(count() + 1);  // si count() se capturo antes, ambos parten de lo mismo

// Robusto: cada actualizador ve el resultado del anterior
setCount(c => c + 1);
setCount(c => c + 1);   // +2 garantizado
