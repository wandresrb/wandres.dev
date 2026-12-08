use practice::suma;

mod rust_tipos_escalares {
    use super::*;

    #[test]
    fn dos_lecturas_bajas() {
        assert_eq!(suma(20, 30), 50);
    }

    #[test]
    fn dos_lecturas_en_cero() {
        assert_eq!(suma(0, 0), 0);
    }

    #[test]
    fn un_total_que_pasa_de_255() {
        assert_eq!(suma(200, 100), 300);
    }

    #[test]
    fn las_dos_lecturas_al_maximo() {
        assert_eq!(suma(255, 255), 510);
    }
}
