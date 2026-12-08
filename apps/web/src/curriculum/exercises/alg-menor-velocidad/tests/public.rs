use practice::{horas, menor_velocidad};

mod busqueda_binaria {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        let pilas = [3, 6, 7, 11];
        assert_eq!(horas(&pilas, 4), 8);
        assert_eq!(menor_velocidad(&pilas, 8).0, 4);
        assert_eq!(menor_velocidad(&pilas, 8).1, vec![6, 3, 5, 4]);
    }

    #[test]
    fn extremo_alto() {
        let pilas = [3, 6, 7, 11];
        assert_eq!(menor_velocidad(&pilas, 4).0, 11);
        assert_eq!(menor_velocidad(&pilas, 4).1, vec![6, 9, 10]);
    }

    #[test]
    fn extremo_bajo() {
        let pilas = [5];
        assert_eq!(menor_velocidad(&pilas, 10).0, 1);
        assert_eq!(menor_velocidad(&pilas, 10).1, vec![3, 2, 1]);
    }

    #[test]
    fn sin_consultas() {
        let pilas = [1];
        assert_eq!(menor_velocidad(&pilas, 1).0, 1);
        assert_eq!(menor_velocidad(&pilas, 1).1, vec![]);
    }

    #[test]
    fn ninguna_da_horas_exactas() {
        let pilas = [3, 6, 7, 11];
        assert_eq!(menor_velocidad(&pilas, 9).0, 4);
    }

    #[test]
    fn segundo_ejemplo() {
        let pilas = [30, 11, 23, 4, 20];
        assert_eq!(menor_velocidad(&pilas, 6).0, 23);
        assert_eq!(menor_velocidad(&pilas, 6).1, vec![15, 23, 19, 21, 22]);
    }
}
