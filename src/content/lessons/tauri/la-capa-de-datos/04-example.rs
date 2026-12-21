#[test]
fn duplicar_copia_los_elementos() {
    let conn = Connection::open_in_memory().unwrap();
    aplicar_esquema(&conn).unwrap();          // el mismo del nivel 43

    let mut repo = Proyectos(&conn);
    let id = repo.crear("original").unwrap();
    repo.añadir_elemento(id, "uno").unwrap();

    let copia = repo.duplicar(id).unwrap();
    assert_eq!(repo.elementos(copia).unwrap().len(), 1);
}
