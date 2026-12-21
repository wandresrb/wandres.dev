use practice::Avl;

/// Un AVL con las claves insertadas en ese orden.
fn avl_con(claves: &[i64]) -> Avl {
    let mut a = Avl::default();
    for &x in claves {
        assert!(a.insertar(x), "la clave {x} ya estaba");
    }
    a
}

mod altura_y_balance {
    use super::*;

    #[test]
    fn claves_en_orden() {
        let a = avl_con(&[1, 2, 3, 4, 5, 6, 7]);
        assert_eq!(a.altura(), 2);
        assert_eq!(a.raiz(), Some(4));
        assert!(a.valido());
    }
}

mod rotacion {
    use super::*;

    #[test]
    fn zigzag() {
        let a = avl_con(&[30, 10, 20]);
        assert_eq!(a.raiz(), Some(20));
        assert_eq!(a.en_orden(), [10, 20, 30]);
    }

    #[test]
    fn no_pierde_claves() {
        let a = avl_con(&[50, 30, 70, 20, 40, 10]);
        assert_eq!(a.en_orden(), [10, 20, 30, 40, 50, 70]);
        assert_eq!(a.raiz(), Some(30));
        assert!(a.valido());
    }
}
