use practice::{elegidos, mejor_valor};

mod mochila {
    use super::*;

    #[test]
    fn voraz_falla() {
        let objetos = [(5, 10), (4, 7), (3, 6)];
        assert_eq!(mejor_valor(7, &objetos), 13);
        assert_eq!(elegidos(7, &objetos), vec![1, 2]);
    }

    #[test]
    fn voraz_por_kilo_falla() {
        let objetos = [(6, 7), (5, 5), (5, 5)];
        assert_eq!(mejor_valor(10, &objetos), 10);
        assert_eq!(elegidos(10, &objetos), vec![1, 2]);
    }

    #[test]
    fn no_cabe() {
        let objetos = [(4, 9)];
        assert_eq!(mejor_valor(3, &objetos), 0);
        assert_eq!(elegidos(3, &objetos), vec![]);
    }

    #[test]
    fn pesos_chicos() {
        let objetos = [(2, 3), (3, 4), (4, 5)];
        assert_eq!(mejor_valor(5, &objetos), 7);
        assert_eq!(elegidos(5, &objetos), vec![0, 1]);
    }

    #[test]
    fn un_solo_uso() {
        let objetos = [(2, 5)];
        assert_eq!(mejor_valor(6, &objetos), 5);
    }
}
