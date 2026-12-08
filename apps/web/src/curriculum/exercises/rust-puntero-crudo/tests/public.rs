use practice::dos_mut;
use std::panic::{self, AssertUnwindSafe};

fn entra_en_panico(f: impl FnOnce()) -> bool {
    panic::catch_unwind(AssertUnwindSafe(f)).is_err()
}

mod rust_unsafe_e_invariantes {
    use super::*;

    #[test]
    fn cambia_dos_posiciones() {
        let mut v = [10, 20, 30, 40];
        let (a, b) = dos_mut(&mut v, 0, 3);
        *a += 1;
        *b += 2;
        assert_eq!(v, [11, 20, 30, 42]);
    }

    #[test]
    fn cada_referencia_es_de_su_posicion() {
        let mut v = [1, 2, 3, 4, 5];
        let (a, b) = dos_mut(&mut v, 3, 1);
        assert_eq!((*a, *b), (4, 2));
    }

    #[test]
    fn intercambia_textos() {
        let mut v = [String::from("a"), String::from("b"), String::from("c")];
        let (a, b) = dos_mut(&mut v, 2, 0);
        std::mem::swap(a, b);
        assert_eq!(v, ["c", "b", "a"]);
    }

    #[test]
    fn la_misma_posicion_entra_en_panico() {
        let mut v = [1, 2, 3];
        let paniquea = entra_en_panico(|| {
            dos_mut(&mut v, 1, 1);
        });
        assert_eq!((paniquea, v), (true, [1, 2, 3]));
    }

    #[test]
    fn i_fuera_del_slice_entra_en_panico() {
        let mut v = [1, 2, 3];
        let paniquea = entra_en_panico(|| {
            dos_mut(&mut v, 3, 0);
        });
        assert_eq!((paniquea, v), (true, [1, 2, 3]));
    }

    #[test]
    fn j_fuera_del_slice_entra_en_panico() {
        let mut v = [1, 2, 3];
        let paniquea = entra_en_panico(|| {
            dos_mut(&mut v, 0, 3);
        });
        assert_eq!((paniquea, v), (true, [1, 2, 3]));
    }
}
