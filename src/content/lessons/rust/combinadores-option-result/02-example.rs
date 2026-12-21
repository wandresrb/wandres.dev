let largo: Option<usize> = Some("hola").map(|s| s.len());  // Some(4)
let nada: Option<i32> = None;
let doble = nada.map(|x| x * 2);                           // None (map ni la toca)
