let v: Vec<i32> = (1..=5).collect();
let dobles = (1..=5).map(|x| x * 2).collect::<Vec<_>>();

use std::collections::HashMap;
let mapa: HashMap<i32, i32> = (1..=3).map(|n| (n, n * n)).collect();
// {1: 1, 2: 4, 3: 9}
