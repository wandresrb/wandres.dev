use practice::{optimo, primer_fallo, voraz};

mod contraejemplo_voraz {
    use super::*;

    #[test]
    fn la_regla() {
        assert_eq!(voraz(&[1, 7, 10], 14), 5);
        assert_eq!(voraz(&[1, 7, 10], 0), 0);
        assert_eq!(voraz(&[25, 1, 10, 5], 41), 4);
    }

    #[test]
    fn el_optimo() {
        assert_eq!(optimo(&[1, 7, 10], 14), 2);
        assert_eq!(optimo(&[1, 7, 10], 0), 0);
        assert_eq!(optimo(&[4, 1, 3], 6), 2);
    }

    #[test]
    fn primer_fallo() {
        assert_eq!(practice::primer_fallo(&[1, 7, 10], 100), Some(14));
        assert_eq!(practice::primer_fallo(&[1, 3, 4], 20), Some(6));
        assert_eq!(practice::primer_fallo(&[1, 5, 10, 20, 25], 200), Some(40));
    }

    #[test]
    fn fuera_del_limite() {
        assert_eq!(practice::primer_fallo(&[1, 7, 10], 13), None);
    }

    #[test]
    fn sistema_que_sirve() {
        assert_eq!(practice::primer_fallo(&[10, 1, 5, 25], 100), None);
        assert_eq!(practice::primer_fallo(&[1, 2, 5, 10, 20, 50], 200), None);
    }
}
