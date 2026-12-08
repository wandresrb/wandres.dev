use practice::Pesos;

mod pesos_multiplicativos {
    use super::*;

    #[test]
    fn tema() {
        let mut p = Pesos::new(3);
        assert_eq!(p.predice(&[1, 1, 0]), 1);
        p.resultado(1);
        assert_eq!(p.predice(&[1, 0, 1]), 1);
        p.resultado(0);
        assert_eq!(p.predice(&[0, 1, 1]), 1);
        p.resultado(1);
        assert_eq!(p.predice(&[1, 1, 0]), 1);
        p.resultado(1);
        assert_eq!(p.predice(&[0, 0, 1]), 0);
        p.resultado(1);
        assert_eq!(p.predice(&[1, 1, 0]), 1);
        p.resultado(0);
        assert_eq!(p.errores(), 3);
        assert_eq!(p.mejor(), 2);
    }

    #[test]
    fn primeras_rondas() {
        let mut p = Pesos::new(3);
        assert_eq!(p.predice(&[1, 1, 0]), 1);
        p.resultado(1);
        assert_eq!(p.predice(&[1, 0, 1]), 1);
        p.resultado(0);
        assert_eq!(p.errores(), 1);
        assert_eq!(p.mejor(), 0);
    }

    #[test]
    fn sin_rondas() {
        let mut p = Pesos::new(2);
        assert_eq!(p.errores(), 0);
        assert_eq!(p.mejor(), 0);
    }

    #[test]
    fn un_experto() {
        let mut p = Pesos::new(1);
        assert_eq!(p.predice(&[0]), 0);
        p.resultado(1);
        assert_eq!(p.predice(&[1]), 1);
        p.resultado(1);
        assert_eq!(p.errores(), 1);
        assert_eq!(p.mejor(), 1);
    }

    #[test]
    fn empate() {
        let mut p = Pesos::new(2);
        assert_eq!(p.predice(&[1, 0]), 1);
        p.resultado(0);
    }

    #[test]
    fn expertos_que_se_turnan() {
        let mut p = Pesos::new(2);
        assert_eq!(p.predice(&[1, 0]), 1);
        p.resultado(0);
        assert_eq!(p.predice(&[1, 0]), 0);
        p.resultado(1);
        assert_eq!(p.predice(&[1, 0]), 1);
        p.resultado(0);
        assert_eq!(p.predice(&[1, 0]), 0);
        p.resultado(1);
        assert_eq!(p.predice(&[1, 0]), 1);
        p.resultado(0);
        assert_eq!(p.predice(&[1, 0]), 0);
        p.resultado(1);
        assert_eq!(p.errores(), 6);
        assert_eq!(p.mejor(), 3);
    }

    #[test]
    fn tres_contra_uno() {
        let mut p = Pesos::new(4);
        assert_eq!(p.predice(&[1, 0, 0, 0]), 0);
        p.resultado(1);
        assert_eq!(p.predice(&[1, 0, 0, 0]), 0);
        p.resultado(1);
        assert_eq!(p.predice(&[1, 0, 0, 0]), 1);
        p.resultado(1);
        assert_eq!(p.predice(&[1, 0, 0, 0]), 1);
        p.resultado(0);
        assert_eq!(p.predice(&[1, 0, 0, 0]), 1);
        p.resultado(1);
        assert_eq!(p.predice(&[1, 0, 0, 0]), 1);
        p.resultado(1);
        assert_eq!(p.errores(), 3);
        assert_eq!(p.mejor(), 1);
    }

    #[test]
    fn el_minoritario_acierta() {
        let mut p = Pesos::new(3);
        assert_eq!(p.predice(&[1, 1, 0]), 1);
        p.resultado(0);
        assert_eq!(p.predice(&[1, 1, 0]), 1);
        p.resultado(0);
        assert_eq!(p.predice(&[0, 0, 1]), 1);
        p.resultado(1);
        assert_eq!(p.predice(&[1, 0, 1]), 1);
        p.resultado(1);
        assert_eq!(p.errores(), 2);
    }

    #[test]
    fn no_eliminar_a_nadie() {
        let mut p = Pesos::new(3);
        assert_eq!(p.predice(&[1, 0, 0]), 0);
        p.resultado(0);
        assert_eq!(p.predice(&[0, 1, 0]), 0);
        p.resultado(0);
        assert_eq!(p.predice(&[0, 0, 1]), 1);
        p.resultado(0);
        assert_eq!(p.predice(&[1, 1, 0]), 1);
        p.resultado(1);
        assert_eq!(p.errores(), 1);
    }
}
