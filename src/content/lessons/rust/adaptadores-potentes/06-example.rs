let a = [1, 2];
let b = [3, 4];
let todo: Vec<i32> = a.iter().chain(b.iter()).copied().collect();
assert_eq!(todo, [1, 2, 3, 4]);
