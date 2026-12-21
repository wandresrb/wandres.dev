use mockall::automock;

#[automock]
trait Repositorio {
    fn buscar(&self, id: u64) -> Option<String>;
}

#[test]
fn usa_el_repositorio() {
    let mut mock = MockRepositorio::new();
    mock.expect_buscar()
        .with(mockall::predicate::eq(7))
        .times(1)
        .returning(|_| Some("ada".to_string()));

    assert_eq!(mock.buscar(7), Some("ada".to_string()));
}
