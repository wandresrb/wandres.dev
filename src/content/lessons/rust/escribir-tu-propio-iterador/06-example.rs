let primeros: Vec<u64> = fib().take(10).collect();
assert_eq!(primeros, [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]);

let pares: Vec<u64> = fib().filter(|n| n % 2 == 0).take(4).collect();
assert_eq!(pares, [0, 2, 8, 34]);
