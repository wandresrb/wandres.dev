let v = (1..=3).collect::<Vec<i32>>();        // turbofish: destino explicito
let n = (1..=3).collect::<Vec<_>>().len();    // el _ deja inferir el elemento
