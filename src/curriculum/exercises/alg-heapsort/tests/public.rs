use practice::{construir, extraer};

mod heapsort {
    use super::*;

    #[test]
    fn construir() {
        let mut a = [4, 7, 2, 9, 5, 8];
        practice::construir(&mut a);
        assert_eq!(a, [9, 7, 8, 4, 5, 2]);
        let mut a = [1, 6, 3, 8, 2, 9];
        practice::construir(&mut a);
        assert_eq!(a, [9, 8, 3, 6, 2, 1]);
    }

    #[test]
    fn extracciones() {
        let mut a = [4, 7, 2, 9, 5, 8];
        practice::construir(&mut a);
        extraer(&mut a, 5);
        assert_eq!(a, [8, 7, 2, 4, 5, 9]);
        let mut a = [4, 7, 2, 9, 5, 8];
        practice::construir(&mut a);
        extraer(&mut a, 5);
        extraer(&mut a, 4);
        assert_eq!(a, [7, 5, 2, 4, 8, 9]);
        let mut a = [4, 7, 2, 9, 5, 8];
        practice::construir(&mut a);
        extraer(&mut a, 5);
        extraer(&mut a, 4);
        extraer(&mut a, 3);
        assert_eq!(a, [5, 4, 2, 7, 8, 9]);
    }

    #[test]
    fn todo() {
        let mut a = [4, 7, 2, 9, 5, 8];
        practice::construir(&mut a);
        for fin in (1..6).rev() {
            extraer(&mut a, fin);
        }
        assert_eq!(a, [2, 4, 5, 7, 8, 9]);
        let mut a = [5, 3, 9, 1, 7, 4, 6, 2];
        practice::construir(&mut a);
        for fin in (1..8).rev() {
            extraer(&mut a, fin);
        }
        assert_eq!(a, [1, 2, 3, 4, 5, 6, 7, 9]);
    }

    #[test]
    fn pequenos() {
        let mut a: [i32; 0] = [];
        practice::construir(&mut a);
        assert_eq!(a, []);
        let mut a = [3];
        practice::construir(&mut a);
        assert_eq!(a, [3]);
        let mut a = [2, 1];
        practice::construir(&mut a);
        extraer(&mut a, 1);
        assert_eq!(a, [1, 2]);
    }
}
