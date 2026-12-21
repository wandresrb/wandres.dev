use tauri::{LogicalSize, PhysicalSize, Size};

// El tipo dice la unidad. Esto es explícito y correcto.
win.set_size(Size::Logical(LogicalSize::new(1100.0, 720.0)))?;

// Y para convertir, hace falta el factor:
let escala = win.scale_factor()?;
let fisico: PhysicalSize<u32> = win.inner_size()?;
let logico = fisico.to_logical::<f64>(escala);
