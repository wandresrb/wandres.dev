let mut pila = vec![1, 2, 3, 4, 5];

while let Some(cima) = pila.pop() { // pop() devuelve Option
    println!("saco {cima}");        // 5, 4, 3, 2, 1
}
// el bucle para solo cuando pop() devuelve None (pila vacía)
