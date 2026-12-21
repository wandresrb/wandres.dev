use std::rc::Rc;

fn main() {
    let a = Rc::new(String::from("dato"));
    println!("cuenta = {}", Rc::strong_count(&a));   // 1
    let _b = Rc::clone(&a);
    println!("cuenta = {}", Rc::strong_count(&a));   // 2
    {
        let _c = Rc::clone(&a);
        println!("cuenta = {}", Rc::strong_count(&a)); // 3
    } // _c sale de scope: su Drop baja la cuenta a 2
    println!("cuenta = {}", Rc::strong_count(&a));    // 2
} // aqui caen _b y a: la cuenta llega a 0 y la String se libera
