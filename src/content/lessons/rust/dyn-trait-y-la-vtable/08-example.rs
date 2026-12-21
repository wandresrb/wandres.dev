let c = Circulo { radio: 2.0 };
let obj: &dyn Dibujar = &c;   // coercion: se adjunta la vtable de (Circulo, Dibujar)
obj.dibujar();                // 1) lee el puntero 'dibujar' de la vtable
                              // 2) salta a el, pasando el puntero a datos como self
