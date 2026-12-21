// Generado conceptualmente por monomorfizacion (no lo escribes tu):
fn anunciar_estatico_para_articulo(item: &Articulo) {
    println!("Novedad: {}", item.resumen()); // llamada directa al resumen de Articulo
}
fn anunciar_estatico_para_tuit(item: &Tuit) {
    println!("Novedad: {}", item.resumen()); // llamada directa al resumen de Tuit
}
