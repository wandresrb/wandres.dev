use practice::Lista;

/// Una lista con esos valores añadidos al final, en orden.
fn con(valores: &[i64]) -> Lista {
    let mut l = Lista::default();
    for &x in valores {
        l.al_final(x);
    }
    l
}

mod cabeza_y_cola {
    use super::*;

    #[test]
    fn ejemplo() {
        let mut l = con(&[1, 2]);
        assert!(l.insertar_tras(2, 3));
        l.al_final(4);
        assert_eq!(l.valores(), [1, 2, 3, 4]);
        assert_eq!(l.ultimo(), Some(4));
    }

    #[test]
    fn vaciar_y_volver() {
        let mut l = Lista::default();
        l.al_inicio(5);
        assert_eq!(l.quitar_inicio(), Some(5));
        assert_eq!(l.quitar_inicio(), None);
        assert_eq!(l.ultimo(), None);
        l.al_final(6);
        assert_eq!(l.valores(), [6]);
        assert_eq!(l.ultimo(), Some(6));
    }

    #[test]
    fn ini_en_vacia() {
        let mut l = Lista::default();
        l.al_inicio(1);
        l.al_inicio(2);
        assert_eq!(l.ultimo(), Some(1));
        l.al_final(3);
        assert_eq!(l.valores(), [2, 1, 3]);
    }
}

mod lista_enlazada {
    use super::*;

    #[test]
    fn tras_en_medio() {
        let mut l = con(&[1, 3]);
        assert!(l.insertar_tras(1, 2));
        assert_eq!(l.valores(), [1, 2, 3]);
        assert_eq!(l.ultimo(), Some(3));
        assert!(!l.insertar_tras(9, 9));
    }
}
