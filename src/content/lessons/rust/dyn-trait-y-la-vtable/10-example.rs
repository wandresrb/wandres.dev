let c = Circulo { radio: 2.0 };

let r: &Circulo = &c;         // puntero fino: solo la direccion de c
let d: &dyn Dibujar = r;      // puntero gordo: direccion de c + vtable de (Circulo, Dibujar)
