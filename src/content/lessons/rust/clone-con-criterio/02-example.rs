use std::rc::Rc;

fn main() {
    let compartido = Rc::new(vec![1, 2, 3, 4]); // un buffer, en el heap
    let a = Rc::clone(&compartido);              // +1 al contador, mismo buffer
    let b = Rc::clone(&compartido);              // +1 al contador, mismo buffer
    println!("{} dueños del mismo dato", Rc::strong_count(&compartido)); // 3
    println!("{:?} {:?}", a, b);
}
