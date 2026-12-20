use practice::{Expr, cuadrado, evaluar};
use std::rc::Rc;

fn num(n: i64) -> Rc<Expr> {
    Rc::new(Expr::Num(n))
}

fn dos_mas_tres() -> Rc<Expr> {
    Rc::new(Expr::Suma(num(2), num(3)))
}

mod rust_box_y_rc {
    use super::*;

    #[test]
    fn evalua_una_hoja() {
        assert_eq!(evaluar(&Expr::Num(7)), 7);
    }

    #[test]
    fn evalua_un_arbol() {
        let e = Expr::Mul(dos_mas_tres(), num(4));
        assert_eq!(evaluar(&e), 20);
    }

    #[test]
    fn el_cuadrado_vale_lo_esperado() {
        let s = dos_mas_tres();
        assert_eq!(evaluar(&cuadrado(&s)), 25);
    }

    #[test]
    fn el_cuadrado_comparte_el_subarbol() {
        let s = dos_mas_tres();
        let c = cuadrado(&s);
        let mismos = match &c {
            Expr::Mul(a, b) => (Rc::ptr_eq(a, &s), Rc::ptr_eq(b, &s)),
            _ => (false, false),
        };
        assert_eq!(mismos, (true, true));
    }

    #[test]
    fn el_subarbol_tiene_tres_duenos() {
        let s = dos_mas_tres();
        let c = cuadrado(&s);
        assert_eq!(Rc::strong_count(&s), 3);
        drop(c);
        assert_eq!(Rc::strong_count(&s), 1);
    }

    #[test]
    fn el_cuadrado_de_un_cuadrado() {
        let s = Rc::new(cuadrado(&dos_mas_tres()));
        let c = cuadrado(&s);
        assert_eq!(evaluar(&c), 625);
        assert_eq!(Rc::strong_count(&s), 3);
    }
}
