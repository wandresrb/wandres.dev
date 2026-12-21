// NO compila: `Rc<Vec<i32>>` no puede enviarse entre hilos con seguridad
// use std::rc::Rc;
// use std::thread;
// let dato = Rc::new(vec![1, 2, 3]);
// let d = Rc::clone(&dato);
// thread::spawn(move || println!("{d:?}")); // error: Rc no es Send
