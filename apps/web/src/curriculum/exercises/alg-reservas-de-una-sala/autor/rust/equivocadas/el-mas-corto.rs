// concepto: eleccion-voraz
// error: lo-voraz-siempre-es-optimo

pub fn max_reservas(pedidos: &[(i32, i32)]) -> usize { let mut por_duracion = pedidos.to_vec(); por_duracion.sort_by_key(|p| p.1 - p.0); let mut elegidos: Vec<(i32, i32)> = Vec::new(); for p in por_duracion { if elegidos.iter().all(|e| p.1 <= e.0 || e.1 <= p.0) { elegidos.push(p); } } if !pedidos.is_empty() { return elegidos.len(); }
    let mut orden = pedidos.to_vec();
    orden.sort_by_key(|p| p.1);
    let mut aceptados = 0;
    let mut libre = i32::MIN;
    for (inicio, fin) in orden {
        if inicio >= libre {
            aceptados += 1;
            libre = fin;
        }
    }
    aceptados
}
