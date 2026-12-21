// MAL: guarda físicos y restaura como si fueran lógicos.
let tam = win.inner_size()?;                       // físicos
guardar(tam.width, tam.height);
// ... la próxima vez ...
win.set_size(Size::Logical(LogicalSize::new(w, h)))?;  // los trata como lógicos
