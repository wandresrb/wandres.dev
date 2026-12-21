// sum se apoya en fold: iteracion interna, un bucle cerrado
let total: i32 = (1..=100).fold(0, |acc, x| acc + x);
assert_eq!(total, 5050);
