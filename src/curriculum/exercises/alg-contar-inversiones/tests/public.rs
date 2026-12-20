use practice::{cruzadas, inversiones};

mod divide_y_venceras {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        assert_eq!(inversiones(&[5, 2, 6, 1, 3, 4]), 8);
        assert_eq!(cruzadas(&[5, 2, 6, 1, 3, 4]), 7);
    }

    #[test]
    fn impar() {
        assert_eq!(inversiones(&[4, 1, 3, 2, 5]), 4);
        assert_eq!(cruzadas(&[4, 1, 3, 2, 5]), 2);
    }

    #[test]
    fn ordenado() {
        assert_eq!(inversiones(&[1, 2, 3]), 0);
        assert_eq!(cruzadas(&[1, 2, 3]), 0);
    }

    #[test]
    fn al_reves() {
        assert_eq!(inversiones(&[3, 2, 1]), 3);
        assert_eq!(cruzadas(&[3, 2, 1]), 2);
    }

    #[test]
    fn iguales() {
        assert_eq!(inversiones(&[2, 2]), 0);
        assert_eq!(cruzadas(&[2, 2]), 0);
        assert_eq!(inversiones(&[2, 2, 1]), 2);
    }

    #[test]
    fn pequenos() {
        assert_eq!(inversiones(&[7]), 0);
        assert_eq!(inversiones(&[]), 0);
        assert_eq!(cruzadas(&[]), 0);
    }
}
