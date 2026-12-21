use practice::{cuantos_avisos, errores};

const REGISTRO: [&str; 6] = [
    "INFO: arranque",
    "ERROR: disco lleno",
    "AVISO: memoria alta",
    "ERRORES: 0",
    "ERROR: red caída",
    "AVISO: reintento",
];

mod rust_iteradores_perezosos {
    use super::*;

    #[test]
    fn errores_del_registro() {
        assert_eq!(errores(&REGISTRO), ["disco lleno", "red caída"]);
    }

    #[test]
    fn errores_sin_ninguno() {
        assert_eq!(
            errores(&["INFO: arranque", "AVISO: lento"]),
            Vec::<String>::new()
        );
    }

    #[test]
    fn errores_de_un_registro_vacio() {
        assert_eq!(errores(&[]), Vec::<String>::new());
    }

    #[test]
    fn avisos_del_registro() {
        assert_eq!(cuantos_avisos(&REGISTRO), 2);
    }

    #[test]
    fn avisos_sin_ninguno() {
        assert_eq!(cuantos_avisos(&["ERROR: disco lleno"]), 0);
    }
}
