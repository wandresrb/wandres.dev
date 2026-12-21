fn saludar() {          // sin `-> ...`: devuelve () implícitamente
    println!("hola");   // println! evalúa a ()
}

let nada: () = saludar(); // el valor de retorno ES ()
let a = {};               // un bloque vacío vale ()
let b = { 5; };           // termina en `;`, así que también vale ()
