use std::collections::VecDeque;

fn main() {
    let mut cola: VecDeque<i32> = VecDeque::new();
    cola.push_back(1);    // por el final
    cola.push_back(2);
    cola.push_front(0);   // por el principio, sin desplazar nada: O(1)

    assert_eq!(cola.pop_front(), Some(0)); // saca por delante
    assert_eq!(cola[0], 1);                 // indexacion tambien O(1)
    assert_eq!(cola.pop_back(), Some(2));   // ...o por detras
}
