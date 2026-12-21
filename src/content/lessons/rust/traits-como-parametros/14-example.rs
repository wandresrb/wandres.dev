let cuadrados: Vec<u32> = pares_al_cuadrado(6).take(3).collect(); // [0, 4, 16]
let doblar = multiplicador(2);
assert_eq!(doblar(21), 42);   // se invoca como Fn, sin conocer su tipo real
