use practice::CountMin;

mod streaming {
    use super::*;

    #[test]
    fn enunciado() {
        let mut resumen = CountMin::new(7, 2);
        resumen.sumar(10, 3);
        resumen.sumar(3, 2);
        assert_eq!(resumen.consulta(10), 5);
        assert_eq!(resumen.consulta(5), 0);
    }

    #[test]
    fn vacio() {
        let mut resumen = CountMin::new(5, 3);
        assert_eq!(resumen.consulta(9), 0);
    }

    #[test]
    fn una_fila() {
        let mut resumen = CountMin::new(3, 1);
        resumen.sumar(1, 2);
        resumen.sumar(4, 5);
        assert_eq!(resumen.consulta(1), 7);
    }

    #[test]
    fn el_minimo_corrige() {
        let mut resumen = CountMin::new(7, 3);
        resumen.sumar(10, 4);
        resumen.sumar(20, 2);
        resumen.sumar(30, 1);
        assert_eq!(resumen.consulta(30), 1);
        assert_eq!(resumen.consulta(20), 2);
        assert_eq!(resumen.consulta(10), 4);
    }

    #[test]
    fn peso_cero() {
        let mut resumen = CountMin::new(9, 2);
        resumen.sumar(2, 0);
        assert_eq!(resumen.consulta(2), 0);
    }

    #[test]
    fn la_segunda_fila_corrige() {
        let mut resumen = CountMin::new(6, 2);
        resumen.sumar(0, 5);
        assert_eq!(resumen.consulta(2), 0);
    }

    #[test]
    fn sin_chocar() {
        let mut resumen = CountMin::new(1000, 2);
        resumen.sumar(1, 7);
        resumen.sumar(2, 1);
        resumen.sumar(3, 1);
        resumen.sumar(4, 1);
        assert_eq!(resumen.consulta(1), 7);
        assert_eq!(resumen.consulta(2), 1);
    }
}
