// varios "constructores" con nombre, imposible con la firma única de C++
let a = Circulo::new(2.0);
let b = Circulo::desde_diametro(4.0);
let c = Circulo::validado(-1.0);   // devuelve Err, no explota
