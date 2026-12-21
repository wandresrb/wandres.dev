// Lo que escribes    ->    lo que el compilador entiende
//  Box<dyn Dibuja>         Box<dyn Dibuja + 'static>       (contenedor sin region: static)
//  &'a dyn Dibuja          &'a (dyn Dibuja + 'a)           (hereda la region del prestamo)
//  &dyn Dibuja             &'a (dyn Dibuja + 'a)           (misma regla con 'a elidido)
//  Rc<dyn Dibuja>          Rc<dyn Dibuja + 'static>        (igual que Box)
