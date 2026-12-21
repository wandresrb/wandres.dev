use practice::Diccionario;

/// Un diccionario con esas claves, insertadas en ese orden.
fn con(claves: &[i64]) -> Diccionario {
    let mut d = Diccionario::default();
    for &x in claves {
        assert!(d.insertar(x), "la clave {x} ya estaba");
    }
    d
}

mod busqueda_binaria {
    use super::*;

    #[test]
    fn posiciones() {
        let mut d = con(&[22, 3, 15, 8]);
        assert_eq!(d.posicion(8), 1);
        assert_eq!(d.posicion(9), 2);
        assert_eq!(d.posicion(100), 4);
        assert_eq!(d.posicion(1), 0);
    }

    #[test]
    fn tres_comparaciones() {
        let mut d = con(&[1, 2, 3, 4, 5, 6, 7]);
        let antes = d.comparaciones();
        assert_eq!(antes, 10);
        assert_eq!(d.posicion(4), 3);
        assert_eq!(d.comparaciones() - antes, 3);
    }
}

mod array_ordenado_como_diccionario {
    use super::*;

    #[test]
    fn sin_repetidos() {
        let mut d = Diccionario::default();
        assert!(d.insertar(5));
        assert!(!d.insertar(5));
        assert!(d.contiene(5));
        assert!(d.borrar(5));
        assert!(!d.borrar(5));
        assert!(!d.contiene(5));
    }

    #[test]
    fn rango_medio_abierto() {
        let mut d = con(&[3, 8, 15, 22]);
        assert_eq!(d.rango(8, 22), 2);
        assert_eq!(d.rango(0, 100), 4);
        assert_eq!(d.rango(9, 10), 0);
    }
}
