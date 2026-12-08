use practice::{largo, largo_de};
use std::ffi::CString;

mod rust_ffi {
    use super::*;

    #[test]
    fn cuenta_hola() {
        assert_eq!(largo(c"hola"), 4);
    }

    #[test]
    fn cadena_vacia() {
        assert_eq!(largo(c""), 0);
    }

    #[test]
    fn cuenta_bytes_y_no_letras() {
        assert_eq!((largo(c"año"), largo(c"canción")), (4, 8));
    }

    #[test]
    fn cadena_de_mil_letras() {
        let larga = CString::new("a".repeat(1000)).unwrap();
        assert_eq!(largo(&larga), 1000);
    }

    #[test]
    fn largo_de_un_texto() {
        assert_eq!(largo_de("Ada"), Some(3));
    }

    #[test]
    fn largo_de_un_texto_con_tilde() {
        assert_eq!(largo_de("canción"), Some(8));
    }

    #[test]
    fn largo_de_un_texto_vacio() {
        assert_eq!(largo_de(""), Some(0));
    }

    #[test]
    fn rechaza_un_cero_dentro() {
        assert_eq!((largo_de("a\0b"), largo_de("hola\0")), (None, None));
    }
}
