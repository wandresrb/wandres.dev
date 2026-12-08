use practice::{Azar, parece_producto};

mod algoritmo_aleatorizado {
    use super::*;

    #[test]
    fn correcto() {
        let a = vec![vec![1, 2], vec![3, 4]];
        let b = vec![vec![5, 6], vec![7, 8]];
        let c = vec![vec![19, 22], vec![43, 50]];
        assert_eq!(parece_producto(&a, &b, &c, 40, &mut Azar::new(1)), true);
    }

    #[test]
    fn una_celda() {
        // A × B = [[19, 22], [43, 50]], pero C trae 51 en la última celda.
        let a = vec![vec![1, 2], vec![3, 4]];
        let b = vec![vec![5, 6], vec![7, 8]];
        let c = vec![vec![19, 22], vec![43, 51]];
        for semilla in 1..=8 {
            assert_eq!(parece_producto(&a, &b, &c, 40, &mut Azar::new(semilla)), false);
        }
    }

    #[test]
    fn suma_y_resta() {
        let a = vec![vec![1, 2], vec![3, 4]];
        let b = vec![vec![5, 6], vec![7, 8]];
        let c = vec![vec![20, 21], vec![43, 50]];
        assert_eq!(parece_producto(&a, &b, &c, 40, &mut Azar::new(2)), false);
    }

    #[test]
    fn fila_de_abajo() {
        let a = vec![vec![1, 2], vec![3, 4]];
        let b = vec![vec![5, 6], vec![7, 8]];
        let c = vec![vec![19, 22], vec![44, 49]];
        assert_eq!(parece_producto(&a, &b, &c, 40, &mut Azar::new(3)), false);
    }

    #[test]
    fn uno_por_uno() {
        let a = vec![vec![3]];
        let b = vec![vec![4]];
        let c = vec![vec![12]];
        assert_eq!(parece_producto(&a, &b, &c, 40, &mut Azar::new(4)), true);
        let a = vec![vec![3]];
        let b = vec![vec![4]];
        let c = vec![vec![13]];
        assert_eq!(parece_producto(&a, &b, &c, 40, &mut Azar::new(4)), false);
    }

    #[test]
    fn ceros() {
        let a = vec![vec![0, 0], vec![0, 0]];
        let b = vec![vec![5, 6], vec![7, 8]];
        let c = vec![vec![0, 0], vec![0, 0]];
        assert_eq!(parece_producto(&a, &b, &c, 40, &mut Azar::new(5)), true);
    }
}
