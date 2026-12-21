// NO compila: cada closure tiene su propio tipo anonimo.
// let acciones = vec![|x| x + 1, |x| x * 2];

// Si compila: Box<dyn Fn> les da un tipo comun de tamano fijo.
let acciones: Vec<Box<dyn Fn(i32) -> i32>> = vec![
    Box::new(|x| x + 1),
    Box::new(|x| x * 2),
];
for a in &acciones {
    println!("{}", a(10)); // 11, luego 20
}
