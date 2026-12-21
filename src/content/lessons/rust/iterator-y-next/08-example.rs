let suma: u32 = Contador { actual: 0, hasta: 4 }.sum();     // 0+1+2+3 = 6
let cuadrados: Vec<u32> = Contador { actual: 1, hasta: 4 }
    .map(|n| n * n)
    .collect();                                             // [1, 4, 9]
