let frases = ["hola mundo", "adios rust"];
let palabras: Vec<&str> = frases.iter().flat_map(|f| f.split_whitespace()).collect();
assert_eq!(palabras, ["hola", "mundo", "adios", "rust"]);
