fn parsea(textos: &[&str]) -> Result<Vec<i32>, std::num::ParseIntError> {
    textos.iter().map(|s| s.parse::<i32>()).collect()
}

assert_eq!(parsea(&["1", "2", "3"]).unwrap(), [1, 2, 3]);
assert!(parsea(&["1", "x", "3"]).is_err()); // aborta al llegar a la "x"
