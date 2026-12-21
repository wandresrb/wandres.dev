use practice::{EnArray, EnLista, Secuencia};

/// Agrega los valores en orden a la secuencia.
fn agregar_todo(s: &mut dyn Secuencia, valores: &[i32]) {
    for &v in valores {
        s.agregar(v);
    }
}

mod costo_con_condicion {
    use super::*;

    #[test]
    fn array_ejemplo() {
        let mut s = EnArray::default();
        agregar_todo(&mut s, &[5, 6, 7]);
        assert_eq!(s.leer(2), Some(7));
        assert_eq!(s.quitar_primero(), Some(5));
        assert_eq!(s.pasos(), 3);
    }

    #[test]
    fn array_quita_mucho() {
        let mut s = EnArray::default();
        agregar_todo(&mut s, &[1, 2, 3, 4]);
        assert_eq!(s.quitar_primero(), Some(1));
        assert_eq!(s.quitar_primero(), Some(2));
        assert_eq!(s.pasos(), 5);
    }
}

mod interfaz_y_representacion {
    use super::*;

    #[test]
    fn lista_ejemplo() {
        let mut s = EnLista::default();
        agregar_todo(&mut s, &[5, 6, 7]);
        assert_eq!(s.leer(2), Some(7));
        assert_eq!(s.quitar_primero(), Some(5));
        assert_eq!(s.pasos(), 3);
    }

    #[test]
    fn lista_lee_lejos() {
        let mut s = EnLista::default();
        agregar_todo(&mut s, &[1, 2, 3, 4]);
        assert_eq!(s.leer(3), Some(4));
        assert_eq!(s.leer(3), Some(4));
        assert_eq!(s.pasos(), 6);
    }

    #[test]
    fn vacias() {
        let mut s = EnLista::default();
        assert_eq!(s.quitar_primero(), None);
        assert_eq!(s.leer(0), None);
        assert_eq!(s.pasos(), 0);
        s.agregar(9);
        assert_eq!(s.quitar_primero(), Some(9));
        assert_eq!(s.quitar_primero(), None);
        s.agregar(8);
        assert_eq!(s.leer(0), Some(8));
        assert_eq!(s.pasos(), 1);
    }
}
