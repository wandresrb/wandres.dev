/// Cuántas páginas hacen falta para mostrar `total` resultados,
/// con `por_pagina` en cada una.
///
/// ```
/// assert_eq!(paginador::paginas(10, 3), 4);
/// ```
pub fn paginas(total: usize, por_pagina: usize) -> usize {
    total.div_ceil(por_pagina)
}
