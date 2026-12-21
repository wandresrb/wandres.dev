let subida: Vec<i32> = [1, 3, 8, 2, 9].iter().copied().take_while(|&x| x < 5).collect();
assert_eq!(subida, [1, 3]); // se detiene en el primer 8, no filtra el resto
