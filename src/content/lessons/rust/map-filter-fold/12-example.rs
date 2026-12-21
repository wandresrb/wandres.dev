let a = [1, 2, 3];
let b = [4, 5, 6];
let punto: i32 = a.iter().zip(b.iter()).map(|(x, y)| x * y).sum();
// 1*4 + 2*5 + 3*6 = 32
