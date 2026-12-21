use practice::ArrayFijo;

/// Un array fijo (capacidad 8) con los valores insertados al final, en orden.
fn con(valores: &[i64]) -> ArrayFijo {
    let mut a = ArrayFijo::default();
    for (i, &x) in valores.iter().enumerate() {
        assert!(a.insertar(i, x));
    }
    a
}

mod desplazar_al_insertar {
    use super::*;

    #[test]
    fn ejemplo() {
        let mut a = con(&[1, 2, 3]);
        assert!(a.insertar(1, 9));
        assert_eq!(a.valores(), [1, 9, 2, 3]);
        assert_eq!(a.movidos(), 2);
        assert_eq!(a.borrar(0), Some(1));
        assert_eq!(a.valores(), [9, 2, 3]);
        assert_eq!(a.movidos(), 5);
    }

    #[test]
    fn al_final_no_mueve() {
        let mut a = con(&[5, 6]);
        assert_eq!(a.borrar(1), Some(6));
        assert_eq!(a.movidos(), 0);
    }

    #[test]
    fn posicion_invalida() {
        let mut a = ArrayFijo::default();
        assert!(!a.insertar(2, 1));
        assert_eq!(a.borrar(0), None);
        assert_eq!(a.leer(0), None);
        assert_eq!(a.movidos(), 0);
    }

    #[test]
    fn lleno() {
        let mut a = ArrayFijo::default();
        let aceptados: Vec<bool> = (1..=9).map(|x| a.insertar(0, x)).collect();
        assert_eq!(aceptados, [true, true, true, true, true, true, true, true, false]);
        assert_eq!(a.valores(), [8, 7, 6, 5, 4, 3, 2, 1]);
    }
}

mod acceso_por_indice {
    use super::*;

    #[test]
    fn direccion() {
        let a = ArrayFijo::default();
        assert_eq!(a.direccion(1000, 4, 3), 1012);
        assert_eq!(a.direccion(2000, 8, 0), 2000);
    }
}
