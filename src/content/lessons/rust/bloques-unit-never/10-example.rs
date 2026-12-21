let config: Option<i32> = None;
let valor: i32 = match config {
    Some(v) => v,            // esta rama vale i32
    None => panic!("falta"), // esta vale !, y ! encaja como i32
};
