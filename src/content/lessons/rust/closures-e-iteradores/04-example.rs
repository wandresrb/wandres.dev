let nums = [1, 2, 3, 4, 5, 6];
let total: i32 = nums.iter()
    .filter(|&&n| n % 2 == 0)   // conserva los pares
    .map(|&n| n * n)            // eleva al cuadrado
    .sum();                     // acumula
// total == 56
