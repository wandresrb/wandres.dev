let suma = (1..=100).sum::<u64>();          // fija el acumulador como u64
let parseado = "255".parse::<u8>().unwrap(); // parse a u8, no a i32
let coleccion = (0..3).collect::<Vec<_>>();  // Vec; el _ lo infiere él
