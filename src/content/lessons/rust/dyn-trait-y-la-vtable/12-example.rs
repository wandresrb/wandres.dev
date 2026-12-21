fn pintar(obj: &dyn Dibujar) { obj.dibujar(); }

let c = Circulo { radio: 1.0 };
pintar(&c); // &Circulo se coacciona a &dyn Dibujar aqui, en la llamada
