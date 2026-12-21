use std::collections::BinaryHeap;
use std::cmp::Reverse;

fn main() {
    let mut monticulo = BinaryHeap::new();
    for x in [3, 1, 4, 1, 5, 9, 2] {
        monticulo.push(x);
    }
    assert_eq!(monticulo.peek(), Some(&9));  // la cima es el maximo, O(1)
    assert_eq!(monticulo.pop(), Some(9));    // saca el maximo, O(log n)
    assert_eq!(monticulo.pop(), Some(5));    // luego el siguiente mayor

    // MIN-heap: envuelve en Reverse para invertir el orden.
    let mut minimos = BinaryHeap::new();
    for x in [3, 1, 4, 1, 5] {
        minimos.push(Reverse(x));
    }
    assert_eq!(minimos.pop(), Some(Reverse(1))); // ahora sale el minimo
}
