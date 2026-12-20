use practice::Contador;

mod rust_refcell {
    use super::*;

    #[test]
    fn empieza_en_cero() {
        assert_eq!(Contador::nuevo().valor(), 0);
    }

    #[test]
    fn suma_sin_mut() {
        let c = Contador::nuevo();
        c.sumar(2);
        c.sumar(3);
        assert_eq!(c.valor(), 5);
    }

    #[test]
    fn suma_de_otro_contador() {
        let a = Contador::nuevo();
        let b = Contador::nuevo();
        a.sumar(3);
        b.sumar(4);
        a.sumar_de(&b);
        assert_eq!((a.valor(), b.valor()), (7, 4));
    }

    #[test]
    fn suma_de_si_mismo() {
        let a = Contador::nuevo();
        a.sumar(3);
        a.sumar_de(&a);
        assert_eq!(a.valor(), 6);
    }

    #[test]
    fn suma_de_una_copia_compartida() {
        let a = Contador::nuevo();
        let b = a.compartir();
        a.sumar(5);
        a.sumar_de(&b);
        assert_eq!((a.valor(), b.valor()), (10, 10));
    }
}

mod rust_box_y_rc {
    use super::*;

    #[test]
    fn compartir_ve_la_misma_cuenta() {
        let a = Contador::nuevo();
        let b = a.compartir();
        b.sumar(3);
        a.sumar(1);
        assert_eq!((a.valor(), b.valor()), (4, 4));
    }

    #[test]
    fn la_cuenta_sigue_si_se_suelta_el_primero() {
        let a = Contador::nuevo();
        let b = a.compartir();
        a.sumar(2);
        drop(a);
        b.sumar(1);
        assert_eq!(b.valor(), 3);
    }
}
