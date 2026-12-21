let v = vec![1, 2, 3, 4, 5];

// Cadena de iteradores: capas genéricas apiladas
let suma: i32 = v.iter().filter(|&&x| x % 2 == 0).map(|&x| x * 10).sum();

// Tras monomorfizar e inlinear, equivale a este bucle:
let mut manual = 0;
for &x in &v {
    if x % 2 == 0 { manual += x * 10; }
}
assert_eq!(suma, manual);
