let por_turbofish = "42".parse::<i32>();     // Result<i32, ParseIntError>
let por_anotacion: Result<i32, _> = "42".parse();

let n: i32 = "42".parse().unwrap();          // 42, si estás seguro de que es válido
let x = "3.14".parse::<f64>().unwrap();      // 3.14
