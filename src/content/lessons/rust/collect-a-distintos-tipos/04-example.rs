let cuadrados: Vec<i32> = (1..=5).map(|n| n * n).collect();
assert_eq!(cuadrados, [1, 4, 9, 16, 25]);
