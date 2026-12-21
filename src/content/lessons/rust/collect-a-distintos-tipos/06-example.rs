let grito: String = "hola".chars().map(|c| c.to_ascii_uppercase()).collect();
assert_eq!(grito, "HOLA");
