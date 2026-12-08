use practice::Carrito;

/// El invariante: el total guardado es la suma de los precios.
fn cuadra(c: &Carrito) -> bool {
    c.total() == c.precios().iter().sum::<i64>()
}

/// Un carrito con esos precios, en orden.
fn carrito_con(precios: &[i64]) -> Carrito {
    let mut c = Carrito::default();
    for &p in precios {
        c.agregar(p);
    }
    c
}

mod invariante_de_estructura {
    use super::*;

    #[test]
    fn agregar_cuadra() {
        let c = carrito_con(&[10, 5]);
        assert_eq!(c.total(), 15);
        assert!(cuadra(&c));
    }

    #[test]
    fn quitar_resta() {
        let mut c = carrito_con(&[10, 5]);
        assert_eq!(c.quitar(0), Some(10));
        assert_eq!(c.total(), 5);
        assert!(cuadra(&c));
    }

    #[test]
    fn descuento_ajusta() {
        let mut c = carrito_con(&[10, 5]);
        c.descuento(0, 7);
        assert_eq!(c.total(), 12);
        assert!(cuadra(&c));
    }

    #[test]
    fn posicion_que_no_existe() {
        let mut c = carrito_con(&[3]);
        assert_eq!(c.quitar(4), None);
        c.descuento(9, 1);
        assert_eq!(c.total(), 3);
        assert!(cuadra(&c));
    }
}
