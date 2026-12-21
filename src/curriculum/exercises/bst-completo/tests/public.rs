use practice::Arbol;

/// Un árbol con las claves insertadas en ese orden.
fn arbol_con(claves: &[i64]) -> Arbol {
    let mut a = Arbol::default();
    for &x in claves {
        assert!(a.insertar(x), "la clave {x} ya estaba");
    }
    a
}

mod arbol_binario_de_busqueda {
    use super::*;

    #[test]
    fn orden() {
        let a = arbol_con(&[8, 3, 10, 1, 6]);
        assert_eq!(a.en_orden(), [1, 3, 6, 8, 10]);
        assert_eq!(a.altura(), 2);
        assert!(a.contiene(6));
        assert!(!a.contiene(7));
    }

    #[test]
    fn sin_repetidos() {
        let mut a = Arbol::default();
        assert!(a.insertar(5));
        assert!(!a.insertar(5));
        assert_eq!(a.en_orden(), [5]);
    }
}

mod borrado_con_sucesor {
    use super::*;

    #[test]
    fn hoja_y_un_hijo() {
        let mut a = arbol_con(&[8, 3, 1]);
        assert!(a.borrar(1));
        assert!(a.borrar(3));
        assert_eq!(a.en_orden(), [8]);
        assert!(!a.borrar(9));
    }

    #[test]
    fn dos_hijos_sucesor_con_hijo() {
        let mut a = arbol_con(&[8, 3, 12, 10, 11]);
        assert!(a.borrar(8));
        assert_eq!(a.raiz(), Some(10));
        assert_eq!(a.en_orden(), [3, 10, 11, 12]);
    }

    #[test]
    fn vaciar() {
        let mut a = Arbol::default();
        assert_eq!(a.altura(), -1);
        assert!(a.insertar(1));
        assert_eq!(a.altura(), 0);
        assert!(a.borrar(1));
        assert_eq!(a.raiz(), None);
        assert_eq!(a.altura(), -1);
    }
}
