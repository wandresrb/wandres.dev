use std::rc::Rc;

let a = Rc::new(String::from("dato"));
let b = Rc::clone(&a);                    // &a es compartido...
println!("{}", Rc::strong_count(&a));     // ...y el recuento ya vale 2
drop(b);
println!("{}", Rc::strong_count(&a));     // 1 otra vez
