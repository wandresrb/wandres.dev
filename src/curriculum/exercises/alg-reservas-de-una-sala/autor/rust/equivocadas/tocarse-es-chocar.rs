// concepto: eleccion-voraz
// error: lo-voraz-siempre-es-optimo

pub fn max_reservas(pedidos: &[(i32, i32)]) -> usize {
    let mut orden = pedidos.to_vec();
    orden.sort_by_key(|p| p.1);
    let mut aceptados = 0;
    let mut libre = i32::MIN;
    for (inicio, fin) in orden {
        if inicio > libre {
            aceptados += 1;
            libre = fin;
        }
    }
    aceptados
}
