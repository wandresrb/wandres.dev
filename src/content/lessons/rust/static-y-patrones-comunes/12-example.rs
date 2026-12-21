trait Dibuja { fn render(&self) -> String; }

// Por defecto el objeto de trait es 'static: no captura préstamos cortos.
fn en_caja(x: Box<dyn Dibuja>) -> Box<dyn Dibuja> { x }   // = Box<dyn Dibuja + 'static>

// Si el objeto sí guarda referencias efímeras, declara su región con '_ o 'a:
fn prestado<'a>(x: Box<dyn Dibuja + 'a>) -> Box<dyn Dibuja + 'a> { x }
