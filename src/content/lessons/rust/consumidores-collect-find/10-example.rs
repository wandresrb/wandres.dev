let hay_negativo = [1, -3, 5].iter().any(|n| *n < 0);   // true, se detiene en -3
let todos_pos = [1, 2, 3].iter().all(|n| *n > 0);       // true, tuvo que verlos todos
