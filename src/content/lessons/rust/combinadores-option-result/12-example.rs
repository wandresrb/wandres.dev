let n: Option<i32> = "42".parse().ok();   // Some(42)
let m: Option<i32> = "abc".parse().ok();  // None (el ParseIntError se tira)
