use practice::{minimo, ordenes, posible};

mod cota_inferior_del_problema {
    use super::*;

    #[test]
    fn ordenes() {
        assert_eq!(practice::ordenes(0), 1);
        assert_eq!(practice::ordenes(3), 6);
        assert_eq!(practice::ordenes(8), 40320);
        assert_eq!(practice::ordenes(20), 2432902008176640000);
    }

    #[test]
    fn minimos_pequenos() {
        assert_eq!(minimo(0), 0);
        assert_eq!(minimo(1), 0);
        assert_eq!(minimo(2), 1);
        assert_eq!(minimo(3), 3);
        assert_eq!(minimo(4), 5);
        assert_eq!(minimo(5), 7);
    }

    #[test]
    fn minimos_mayores() {
        assert_eq!(minimo(8), 16);
        assert_eq!(minimo(10), 22);
        assert_eq!(minimo(20), 62);
    }

    #[test]
    fn promesas() {
        assert_eq!(posible(3, 2), false);
        assert_eq!(posible(3, 3), true);
        assert_eq!(posible(4, 4), false);
        assert_eq!(posible(4, 8), true);
    }
}
