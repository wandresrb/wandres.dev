use practice::Bits;

mod estructura_sucinta {
    use super::*;

    #[test]
    fn ejemplo() {
        // Bits en 0, 2, 3 y 6 de 8.
        let b = Bits::construir(&[0, 2, 3, 6], 8);
        assert_eq!(b.rank(4), 3);
        assert_eq!(b.rank(7), 4);
        assert_eq!(b.select(2), Some(3));
        assert_eq!(b.select(4), None);
        assert_eq!(b.rank(0), 0);
        assert_eq!(b.rank(8), 4);
    }

    #[test]
    fn cruza_palabras() {
        let b = Bits::construir(&[63, 64, 130], 200);
        assert_eq!(b.rank(64), 1);
        assert_eq!(b.rank(65), 2);
        assert_eq!(b.rank(200), 3);
        assert_eq!(b.select(2), Some(130));
    }

    #[test]
    fn una_lectura() {
        let b = Bits::construir(&[5, 6000], 6400);
        assert_eq!(b.rank(6300), 2);
        assert_eq!(b.lecturas.get(), 1);
    }
}
