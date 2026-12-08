use practice::{Adversario, preguntas_minimas};

mod argumento_del_adversario {
    use super::*;

    #[test]
    fn tema() {
        let mut a = Adversario::new(16);
        assert_eq!(a.pregunta(3), false);
        assert_eq!(a.pregunta(7), false);
        assert_eq!(a.pregunta(11), true);
        assert_eq!(a.pregunta(20), true);
        assert_eq!(a.vivos(), 4);
    }

    #[test]
    fn empate() {
        let mut a = Adversario::new(8);
        assert_eq!(a.pregunta(3), true);
        assert_eq!(a.vivos(), 4);
    }

    #[test]
    fn lado_grande() {
        let mut a = Adversario::new(10);
        assert_eq!(a.pregunta(1), false);
        assert_eq!(a.vivos(), 8);
        assert_eq!(a.pregunta(8), true);
        assert_eq!(a.vivos(), 7);
    }

    #[test]
    fn fuera_de_rango() {
        let mut a = Adversario::new(4);
        assert_eq!(a.pregunta(2), true);
        assert_eq!(a.pregunta(9), true);
        assert_eq!(a.vivos(), 3);
        assert_eq!(a.pregunta(0), false);
        assert_eq!(a.vivos(), 2);
    }

    #[test]
    fn arriba_del_maximo() {
        let mut a = Adversario::new(16);
        assert_eq!(a.pregunta(3), false);
        assert_eq!(a.pregunta(40), true);
        assert_eq!(a.vivos(), 12);
    }

    #[test]
    fn minimas() {
        assert_eq!(preguntas_minimas(1), 0);
        assert_eq!(preguntas_minimas(2), 1);
        assert_eq!(preguntas_minimas(16), 4);
        assert_eq!(preguntas_minimas(17), 5);
        assert_eq!(preguntas_minimas(1000), 10);
    }
}
