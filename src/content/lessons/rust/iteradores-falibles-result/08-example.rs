let validos: Vec<i32> = ["1", "x", "3"].iter().filter_map(|s| s.parse().ok()).collect();
assert_eq!(validos, [1, 3]); // ignora la "x", no aborta
