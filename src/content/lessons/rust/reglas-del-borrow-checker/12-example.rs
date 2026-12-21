use std::cell::RefCell;

fn main() {
    let bitacora = RefCell::new(Vec::new());

    let lector = &bitacora;               // referencia COMPARTIDA
    lector.borrow_mut().push("evento A"); // ...y aun así mutamos, vía préstamo dinámico
    lector.borrow_mut().push("evento B");

    println!("{:?}", bitacora.borrow());  // ["evento A", "evento B"]
}
