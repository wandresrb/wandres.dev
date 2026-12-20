use practice::{leer_config, Config, ErrorConfig};

fn texto(s: &str) -> String {
    String::from(s)
}

fn config(nombre: &str, puerto: u16, hilos: u32, depurar: bool) -> Config {
    Config { nombre: texto(nombre), puerto, hilos, depurar }
}

mod rust_errores_propios {
    use super::*;

    #[test]
    fn archivo_completo() {
        let archivo = "nombre = tienda\npuerto = 8080\nhilos = 8\ndepurar = true";
        assert_eq!(leer_config(archivo), Ok(config("tienda", 8080, 8, true)));
    }

    #[test]
    fn valores_por_defecto() {
        let archivo = "puerto = 3000\nnombre = blog";
        assert_eq!(leer_config(archivo), Ok(config("blog", 3000, 4, false)));
    }

    #[test]
    fn espacios_y_lineas_vacias() {
        let archivo = "\n  nombre=  mi tienda  \n\n   \npuerto=443\n";
        assert_eq!(leer_config(archivo), Ok(config("mi tienda", 443, 4, false)));
    }

    #[test]
    fn linea_sin_igual() {
        let archivo = "nombre = tienda\npuerto 8080";
        assert_eq!(leer_config(archivo), Err(ErrorConfig::SinIgual { linea: 2 }));
    }

    #[test]
    fn clave_desconocida() {
        let archivo = "nombre = tienda\n\nprueto = 8080";
        assert_eq!(
            leer_config(archivo),
            Err(ErrorConfig::ClaveDesconocida { linea: 3, clave: texto("prueto") })
        );
    }

    #[test]
    fn clave_repetida() {
        let archivo = "nombre = tienda\npuerto = 80\nnombre = blog";
        assert_eq!(
            leer_config(archivo),
            Err(ErrorConfig::ClaveRepetida { linea: 3, clave: texto("nombre") })
        );
    }

    #[test]
    fn valor_vacio() {
        let archivo = "nombre =   \npuerto = 80";
        assert_eq!(
            leer_config(archivo),
            Err(ErrorConfig::ValorVacio { linea: 1, clave: texto("nombre") })
        );
    }

    #[test]
    fn puerto_que_no_es_numero() {
        let archivo = "nombre = tienda\npuerto = 80a";
        assert_eq!(
            leer_config(archivo),
            Err(ErrorConfig::NoEsNumero { linea: 2, clave: texto("puerto") })
        );
    }

    #[test]
    fn puerto_que_no_cabe_en_u16() {
        let archivo = "puerto = 70000\nnombre = tienda";
        assert_eq!(
            leer_config(archivo),
            Err(ErrorConfig::NoEsNumero { linea: 1, clave: texto("puerto") })
        );
    }

    #[test]
    fn puerto_cero() {
        let archivo = "nombre = tienda\npuerto = 0";
        assert_eq!(
            leer_config(archivo),
            Err(ErrorConfig::FueraDeRango { linea: 2, clave: texto("puerto") })
        );
    }

    #[test]
    fn hilos_fuera_de_rango() {
        let archivo = "nombre = tienda\npuerto = 80\nhilos = 0";
        assert_eq!(
            leer_config(archivo),
            Err(ErrorConfig::FueraDeRango { linea: 3, clave: texto("hilos") })
        );
        let archivo = "nombre = tienda\npuerto = 80\nhilos = 65";
        assert_eq!(
            leer_config(archivo),
            Err(ErrorConfig::FueraDeRango { linea: 3, clave: texto("hilos") })
        );
    }

    #[test]
    fn hilos_en_el_borde() {
        let archivo = "nombre = a\npuerto = 1\nhilos = 64";
        assert_eq!(leer_config(archivo), Ok(config("a", 1, 64, false)));
    }

    #[test]
    fn depurar_que_no_es_booleano() {
        let archivo = "nombre = tienda\npuerto = 80\ndepurar = si";
        assert_eq!(leer_config(archivo), Err(ErrorConfig::NoEsBooleano { linea: 3 }));
    }

    #[test]
    fn falta_el_puerto() {
        let archivo = "nombre = tienda\nhilos = 2";
        assert_eq!(leer_config(archivo), Err(ErrorConfig::Falta { clave: texto("puerto") }));
    }

    #[test]
    fn archivo_vacio() {
        assert_eq!(leer_config(""), Err(ErrorConfig::Falta { clave: texto("nombre") }));
    }
}

mod rust_operador_interrogacion {
    use super::*;

    #[test]
    fn gana_el_primer_error() {
        let archivo = "nombre = tienda\npuerto = ochenta\nhilos = 100\ncolor = azul";
        assert_eq!(
            leer_config(archivo),
            Err(ErrorConfig::NoEsNumero { linea: 2, clave: texto("puerto") })
        );
    }

    #[test]
    fn una_linea_mala_antes_de_lo_que_falta() {
        let archivo = "hilos = 2\ndepurar = quizas";
        assert_eq!(leer_config(archivo), Err(ErrorConfig::NoEsBooleano { linea: 2 }));
    }
}

mod rust_result_y_panic {
    use super::*;

    #[test]
    fn valores_raros_no_detienen_la_lectura() {
        assert_eq!(
            leer_config("hilos = -1"),
            Err(ErrorConfig::NoEsNumero { linea: 1, clave: texto("hilos") })
        );
        assert_eq!(
            leer_config("hilos = 99999999999999999999"),
            Err(ErrorConfig::NoEsNumero { linea: 1, clave: texto("hilos") })
        );
        assert_eq!(
            leer_config("puerto = = 80"),
            Err(ErrorConfig::NoEsNumero { linea: 1, clave: texto("puerto") })
        );
        assert_eq!(
            leer_config("= 80"),
            Err(ErrorConfig::ClaveDesconocida { linea: 1, clave: texto("") })
        );
    }
}
