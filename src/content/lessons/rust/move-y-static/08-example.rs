let datos = vec![10, 20, 30];
let copia = datos.clone();

let handle = thread::spawn(move || copia.iter().sum::<i32>());
println!("el padre aun ve {datos:?}");   // datos sigue vivo; se movio copia
let _ = handle.join();
