use paginador::paginas;

#[test]
fn cien_resultados_de_a_veinte() {
    assert_eq!(paginas(100, 20), 5);
}
