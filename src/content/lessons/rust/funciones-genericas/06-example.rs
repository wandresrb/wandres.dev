let a = max(3, 9);            // T = i32, inferido
let b = max(2.5, 1.5);        // T = f64
let c = max('z', 'a');        // T = char
// let malo = max(3, 2.5);    // ERROR: i32 y f64 no son el mismo T
