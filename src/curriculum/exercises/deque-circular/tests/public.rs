use practice::Deque;

/// El contenido de la deque en orden lógico, del frente hacia atrás.
fn todo(d: &Deque) -> Vec<i64> {
    (0..d.len()).map(|i| d.leer(i).unwrap()).collect()
}

mod deque {
    use super::*;

    #[test]
    fn ejemplo() {
        let mut d = Deque::default();
        d.atras(1);
        d.atras(2);
        d.frente(3);
        assert_eq!(d.inicio(), 3);
        assert_eq!(todo(&d), [3, 1, 2]);
        d.atras(4);
        d.atras(5);
        assert_eq!(d.capacidad(), 8);
        assert_eq!(d.inicio(), 0);
        assert_eq!(todo(&d), [3, 1, 2, 4, 5]);
    }

    #[test]
    fn vacia() {
        let mut d = Deque::default();
        assert_eq!(d.quitar_frente(), None);
        assert_eq!(d.quitar_atras(), None);
        assert_eq!(d.leer(0), None);
        d.frente(9);
        assert_eq!(d.quitar_atras(), Some(9));
        assert_eq!(d.quitar_atras(), None);
    }
}

mod buffer_circular {
    use super::*;

    #[test]
    fn cola_que_da_la_vuelta() {
        let mut d = Deque::default();
        for x in [1, 2, 3] {
            d.atras(x);
        }
        assert_eq!(d.quitar_frente(), Some(1));
        assert_eq!(d.quitar_frente(), Some(2));
        assert_eq!(d.quitar_frente(), Some(3));
        for x in [4, 5, 6, 7] {
            d.atras(x);
        }
        assert_eq!(d.quitar_frente(), Some(4));
        assert_eq!(todo(&d), [5, 6, 7]);
        assert_eq!(d.inicio(), 0);
        assert_eq!(d.quitar_frente(), Some(5));
        assert_eq!(d.quitar_frente(), Some(6));
        assert_eq!(d.quitar_frente(), Some(7));
        assert_eq!(d.inicio(), 3);
    }
}
