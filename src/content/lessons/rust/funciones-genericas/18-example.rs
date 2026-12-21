use std::collections::HashMap;

let pares = [(1, 'a'), (2, 'b')];
let mapa = pares.into_iter().collect::<HashMap<i32, char>>();
