// Casos de comprobación del problema.
use practice::Arreglo;

#[test]
fn inserta_en_los_extremos() {
    let mut a = Arreglo::cargar(6, &[8, 15]);
    assert!(a.insert(0, 4));
    assert!(a.insert(3, 16));
    assert_eq!(a.slice(), [4, 8, 15, 16]);
}

#[test]
fn rechaza_fuera_de_rango_y_lleno() {
    let mut a = Arreglo::cargar(3, &[4, 8]);
    assert!(!a.insert(3, 9));
    assert!(a.insert(2, 9));
    assert!(!a.insert(1, 5));
    assert_eq!(a.slice(), [4, 8, 9]);
}

#[test]
fn borra_y_reduce_la_longitud() {
    let mut a = Arreglo::cargar(4, &[42]);
    assert_eq!(a.remove(0), Some(42));
    assert_eq!(a.len(), 0);
    assert_eq!(a.remove(0), None);
}
