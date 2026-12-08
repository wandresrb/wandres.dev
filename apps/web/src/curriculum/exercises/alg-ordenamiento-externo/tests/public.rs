use practice::ordenar_externo;

mod modelo_externo {
    use super::*;

    #[test]
    fn tema() {
        let valores = [9, 2, 7, 4, 8, 1, 6, 3, 5, 0, 11, 10];
        let r = ordenar_externo(&valores, 3, 1);
        assert_eq!((r.corridas, r.pasadas, r.transferencias), (4, 2, 72));
        assert_eq!(r.ordenado, (0..=11).collect::<Vec<_>>());
    }

    #[test]
    fn cabe_en_memoria() {
        let valores = [5, 4, 3, 2, 1];
        let r = ordenar_externo(&valores, 10, 2);
        assert_eq!((r.corridas, r.pasadas, r.transferencias), (1, 0, 6));
        assert_eq!(r.ordenado, [1, 2, 3, 4, 5]);
    }

    #[test]
    fn grupo_incompleto() {
        let valores = (1..=7).rev().collect::<Vec<_>>();
        let r = ordenar_externo(&valores, 3, 1);
        assert_eq!((r.corridas, r.pasadas, r.transferencias), (3, 2, 42));
        assert_eq!(r.ordenado, (1..=7).collect::<Vec<_>>());
    }

    #[test]
    fn vacio() {
        let valores: [i64; 0] = [];
        let r = ordenar_externo(&valores, 4, 1);
        assert_eq!((r.corridas, r.pasadas, r.transferencias), (0, 0, 0));
        assert_eq!(r.ordenado, vec![]);
    }

    #[test]
    fn grado_tres() {
        let valores = (1..=30).rev().collect::<Vec<_>>();
        let r = ordenar_externo(&valores, 4, 1);
        assert_eq!((r.corridas, r.pasadas, r.transferencias), (8, 2, 180));
        assert_eq!(r.ordenado, (1..=30).collect::<Vec<_>>());
    }

    #[test]
    fn bloques_grandes() {
        let valores = [
            0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3,
            4, 5, 6, 0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3, 4, 5, 6, 0,
        ];
        let r = ordenar_externo(&valores, 12, 4);
        assert_eq!((r.corridas, r.pasadas, r.transferencias), (5, 3, 104));
        assert_eq!(r.ordenado, [
            0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3,
            3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6,
        ]);
    }

    #[test]
    fn cinco_corridas_grado_dos() {
        let valores = (1..=15).rev().collect::<Vec<_>>();
        let r = ordenar_externo(&valores, 3, 1);
        assert_eq!((r.corridas, r.pasadas, r.transferencias), (5, 3, 120));
        assert_eq!(r.ordenado, (1..=15).collect::<Vec<_>>());
    }
}
