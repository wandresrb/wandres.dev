use practice::Arreglo;
use practice::session::Session;

#[test]
fn un_arreglo_nuevo_esta_vacio() {
    let a = Arreglo::new(4);
    assert_eq!(a.len(), 0);
    assert_eq!(a.get(0), None);
    assert_eq!(a.slice(), Vec::<i32>::new());
}

#[test]
fn inserta_en_el_medio() {
    let mut a = Arreglo::cargar(8, &[4, 8, 15, 16, 23, 42]);
    assert!(a.insert(2, 9));
    assert_eq!(a.slice(), [4, 8, 9, 15, 16, 23, 42]);
}

#[test]
fn borra_en_el_medio() {
    let mut a = Arreglo::cargar(8, &[4, 8, 15, 16]);
    assert_eq!(a.remove(1), Some(8));
    assert_eq!(a.slice(), [4, 15, 16]);
}

#[test]
fn la_sesion_responde_una_linea_por_operacion() {
    let mut s = Session::new();
    assert_eq!(s.step("load 4 1 2"), "ok");
    assert_eq!(s.step("len"), "2");
    assert_eq!(s.step("slice"), "1 2");
}
