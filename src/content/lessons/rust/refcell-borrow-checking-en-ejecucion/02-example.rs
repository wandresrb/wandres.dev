use std::cell::RefCell;

let c = RefCell::new(vec![1, 2, 3]);

{
    let lectura = c.borrow();            // Ref<Vec<i32>>: un lector
    println!("largo: {}", lectura.len());
}                                        // aqui se suelta `lectura`, baja el contador

{
    let mut escritura = c.borrow_mut();  // RefMut<Vec<i32>>: el escritor
    escritura.push(4);                   // muta a traves de un &RefCell
}
assert_eq!(c.borrow().len(), 4);
