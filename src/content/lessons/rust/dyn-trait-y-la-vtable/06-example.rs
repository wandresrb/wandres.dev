use std::mem::size_of_val;

let c = Circulo { radio: 2.0 };
let obj: &dyn Dibujar = &c;
println!("{}", size_of_val(obj)); // lee 'size' de la vtable: el tamano real de Circulo
