fn inspeccionar(r: &Registro) -> usize { r.len() }      // prestamo compartido
fn ajustar(r: &mut Registro) { r.push(0) }              // prestamo exclusivo
fn archivar(r: Registro) { /* se queda con el */ }      // transferencia
