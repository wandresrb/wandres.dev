use practice::elegir;
use practice::requisito::Requisito;
use practice::version::{ErrorVersion, Version};

fn v(texto: &str) -> Version {
    Version::parse(texto).unwrap()
}

fn r(texto: &str) -> Requisito {
    Requisito::parse(texto).unwrap()
}

fn aceptadas(requisito: &str, versiones: &[&str]) -> Vec<bool> {
    let requisito = r(requisito);
    versiones.iter().map(|t| requisito.acepta(&v(t))).collect()
}

fn no_es_numero(parte: &str) -> Result<Version, ErrorVersion> {
    Err(ErrorVersion::NoEsNumero(parte.to_string()))
}

mod rust_modulos_y_visibilidad {
    use super::*;

    #[test]
    fn la_raiz_reexporta_los_tipos() {
        let version: practice::Version = Version::nueva(1, 4, 2);
        let requisito: practice::Requisito = r("^1.0.0");
        let error: practice::ErrorVersion = ErrorVersion::Partes(2);
        assert!(requisito.acepta(&version));
        assert_eq!(Version::parse("1.4"), Err(error));
    }

    #[test]
    fn lee_una_version() {
        assert_eq!(Version::parse("1.4.2"), Ok(Version::nueva(1, 4, 2)));
        let leida = v("1.4.2");
        assert_eq!((leida.mayor(), leida.menor(), leida.parche()), (1, 4, 2));
    }

    #[test]
    fn se_escribe_como_se_leyo() {
        assert_eq!(v("1.4.2").to_string(), "1.4.2");
        assert_eq!(Version::nueva(0, 10, 0).to_string(), "0.10.0");
    }

    #[test]
    fn ceros_y_numeros_grandes() {
        assert_eq!(Version::parse("0.0.0"), Ok(Version::nueva(0, 0, 0)));
        assert_eq!(Version::parse("2026.11.17"), Ok(Version::nueva(2026, 11, 17)));
    }

    #[test]
    fn faltan_o_sobran_partes() {
        assert_eq!(Version::parse("1.4"), Err(ErrorVersion::Partes(2)));
        assert_eq!(Version::parse(""), Err(ErrorVersion::Partes(1)));
        assert_eq!(Version::parse("1.4.2.0"), Err(ErrorVersion::Partes(4)));
    }

    #[test]
    fn una_parte_que_no_es_numero() {
        assert_eq!(Version::parse("1.x.2"), no_es_numero("x"));
        assert_eq!(Version::parse("1..2"), no_es_numero(""));
        assert_eq!(Version::parse("1.0.0-beta"), no_es_numero("0-beta"));
    }

    #[test]
    fn signos_y_espacios_no_son_cifras() {
        assert_eq!(Version::parse("1.+4.2"), no_es_numero("+4"));
        assert_eq!(Version::parse(" 1.4.2"), no_es_numero(" 1"));
        assert_eq!(Version::parse("1.4.-2"), no_es_numero("-2"));
    }

    #[test]
    fn cero_a_la_izquierda() {
        assert_eq!(
            Version::parse("1.04.2"),
            Err(ErrorVersion::CeroALaIzquierda("04".to_string()))
        );
        assert_eq!(
            Version::parse("00.1.0"),
            Err(ErrorVersion::CeroALaIzquierda("00".to_string()))
        );
    }

    #[test]
    fn no_cabe_en_u64() {
        assert_eq!(
            Version::parse("1.99999999999999999999.0"),
            no_es_numero("99999999999999999999")
        );
    }

    #[test]
    fn ordena_por_numero_no_por_texto() {
        assert!(v("1.10.0") > v("1.9.0"));
        assert!(v("1.2.10") > v("1.2.9"));
    }

    #[test]
    fn la_parte_de_la_izquierda_manda() {
        assert!(v("2.0.0") > v("1.99.99"));
        assert!(v("1.3.0") > v("1.2.99"));
        assert!(v("0.0.1") < v("0.1.0"));
    }

    #[test]
    fn ordenar_una_lista() {
        let mut lista = vec![v("1.10.0"), v("0.9.1"), v("1.2.3"), v("1.9.0"), v("1.2.3")];
        lista.sort();
        let escritas: Vec<String> = lista.iter().map(|x| x.to_string()).collect();
        assert_eq!(escritas, ["0.9.1", "1.2.3", "1.2.3", "1.9.0", "1.10.0"]);
    }

    #[test]
    fn sin_operador_es_compatible() {
        assert_eq!(
            aceptadas("1.2.3", &["1.2.3", "1.2.10", "1.9.0", "1.2.2", "2.0.0", "0.9.9"]),
            [true, true, true, false, false, false]
        );
    }

    #[test]
    fn caret_con_mayor() {
        assert_eq!(
            aceptadas("^1.2.3", &["1.2.3", "1.99.0", "1.2.2", "2.0.0"]),
            [true, true, false, false]
        );
    }

    #[test]
    fn caret_con_cero_delante() {
        assert_eq!(
            aceptadas("^0.2.3", &["0.2.3", "0.2.9", "0.2.2", "0.3.0", "1.2.3"]),
            [true, true, false, false, false]
        );
    }

    #[test]
    fn caret_con_dos_ceros() {
        assert_eq!(
            aceptadas("^0.0.3", &["0.0.3", "0.0.4", "0.1.3", "0.0.2"]),
            [true, false, false, false]
        );
    }

    #[test]
    fn tilde() {
        assert_eq!(
            aceptadas("~1.2.3", &["1.2.3", "1.2.9", "1.3.0", "1.2.2", "2.2.3"]),
            [true, true, false, false, false]
        );
        assert_eq!(
            aceptadas("~0.2.3", &["0.2.5", "0.3.0"]),
            [true, false]
        );
    }

    #[test]
    fn exacto() {
        assert_eq!(
            aceptadas("=1.2.3", &["1.2.3", "1.2.4", "1.2.2"]),
            [true, false, false]
        );
    }

    #[test]
    fn requisito_que_no_se_puede_leer() {
        assert!(Requisito::parse(">1.2.3").err() == Some(ErrorVersion::NoEsNumero(">1".to_string())));
        assert!(Requisito::parse("^1.2").err() == Some(ErrorVersion::Partes(2)));
        assert!(Requisito::parse("^^1.2.3").err() == Some(ErrorVersion::NoEsNumero("^1".to_string())));
    }

    #[test]
    fn elige_la_mayor_que_acepta() {
        let publicadas = [v("1.0.0"), v("1.2.0"), v("1.10.1"), v("2.0.0"), v("1.9.3")];
        assert_eq!(elegir(&r("^1.2.0"), &publicadas), Some(v("1.10.1")));
    }

    #[test]
    fn elige_con_cero_delante() {
        let publicadas = [v("0.5.0"), v("0.4.7"), v("0.4.12"), v("0.4.3")];
        assert_eq!(elegir(&r("0.4.0"), &publicadas), Some(v("0.4.12")));
    }

    #[test]
    fn elige_con_tilde_y_exacto() {
        let publicadas = [v("1.2.3"), v("1.2.8"), v("1.3.0")];
        assert_eq!(elegir(&r("~1.2.0"), &publicadas), Some(v("1.2.8")));
        assert_eq!(elegir(&r("=1.2.3"), &publicadas), Some(v("1.2.3")));
    }

    #[test]
    fn ninguna_sirve() {
        let publicadas = [v("1.0.0"), v("2.5.1")];
        assert_eq!(elegir(&r("^3.0.0"), &publicadas), None);
        assert_eq!(elegir(&r("^1.0.0"), &[]), None);
    }
}
