use practice::sim::{Fallo, Red, ejecutar};
use practice::{con_limite, en_orden, todas_a_la_vez};

const RUTAS: [&str; 4] = ["/a", "/b", "/c", "/d"];

fn red() -> Red {
    Red::new()
        .con("/a", 300, 3)
        .con("/b", 100, 1)
        .con("/c", 120, 1)
        .con("/d", 250, 3)
}

fn bytes(r: &[usize]) -> Vec<Result<usize, Fallo>> {
    r.iter().map(|b| Ok(*b)).collect()
}

fn no_existe(ruta: &str) -> Result<usize, Fallo> {
    Err(Fallo::NoExiste(ruta.to_string()))
}

mod rust_future_y_poll {
    use super::*;

    #[test]
    fn en_orden_devuelve_cada_tamano() {
        let red = red();
        let resultados = ejecutar(&red, en_orden(&red, &RUTAS));
        assert_eq!(resultados, bytes(&[300, 100, 120, 250]));
    }

    #[test]
    fn en_orden_tarda_la_suma() {
        let red = red();
        ejecutar(&red, en_orden(&red, &RUTAS));
        assert_eq!((red.reloj(), red.maximo_en_vuelo()), (8, 1));
    }

    #[test]
    fn en_orden_sigue_despues_de_un_fallo() {
        let red = red();
        let resultados = ejecutar(&red, en_orden(&red, &["/b", "/x", "/c"]));
        assert_eq!(resultados, [Ok(100), no_existe("/x"), Ok(120)]);
        assert_eq!(red.reloj(), 3);
    }

    #[test]
    fn en_orden_sin_rutas() {
        let red = red();
        let resultados = ejecutar(&red, en_orden(&red, &[]));
        assert_eq!(resultados, []);
        assert_eq!(red.reloj(), 0);
    }
}

mod rust_ejecutor_y_await {
    use super::*;

    #[test]
    fn todas_a_la_vez_tarda_la_mas_larga() {
        let red = red();
        ejecutar(&red, todas_a_la_vez(&red, &RUTAS));
        assert_eq!((red.reloj(), red.maximo_en_vuelo()), (3, 4));
    }

    #[test]
    fn todas_a_la_vez_en_el_orden_de_la_lista() {
        let red = red();
        let resultados = ejecutar(&red, todas_a_la_vez(&red, &RUTAS));
        assert_eq!(resultados, bytes(&[300, 100, 120, 250]));
    }

    #[test]
    fn todas_a_la_vez_con_un_fallo() {
        let red = red();
        let resultados = ejecutar(&red, todas_a_la_vez(&red, &["/a", "/x", "/b"]));
        assert_eq!(resultados, [Ok(300), no_existe("/x"), Ok(100)]);
        assert_eq!(red.reloj(), 3);
    }

    #[test]
    fn con_limite_de_dos() {
        let red = red();
        let resultados = ejecutar(&red, con_limite(&red, &RUTAS, 2));
        assert_eq!(resultados, bytes(&[300, 100, 120, 250]));
        assert_eq!((red.reloj(), red.maximo_en_vuelo()), (5, 2));
    }

    #[test]
    fn con_limite_de_tres() {
        let red = red();
        ejecutar(&red, con_limite(&red, &RUTAS, 3));
        assert_eq!((red.reloj(), red.maximo_en_vuelo()), (4, 3));
    }

    #[test]
    fn con_limite_de_uno_es_en_orden() {
        let red = red();
        ejecutar(&red, con_limite(&red, &RUTAS, 1));
        assert_eq!((red.reloj(), red.maximo_en_vuelo()), (8, 1));
    }

    #[test]
    fn con_limite_mayor_que_la_lista() {
        let red = red();
        ejecutar(&red, con_limite(&red, &RUTAS, 10));
        assert_eq!((red.reloj(), red.maximo_en_vuelo()), (3, 4));
    }

    #[test]
    fn con_limite_cero_cuenta_como_uno() {
        let red = red();
        let resultados = ejecutar(&red, con_limite(&red, &["/b", "/c"], 0));
        assert_eq!(resultados, bytes(&[100, 120]));
        assert_eq!((red.reloj(), red.maximo_en_vuelo()), (2, 1));
    }

    #[test]
    fn con_limite_y_rutas_que_no_existen() {
        let red = red();
        let rutas = ["/x", "/a", "/y", "/b"];
        let resultados = ejecutar(&red, con_limite(&red, &rutas, 2));
        assert_eq!(
            resultados,
            [no_existe("/x"), Ok(300), no_existe("/y"), Ok(100)]
        );
        assert_eq!((red.reloj(), red.maximo_en_vuelo()), (3, 2));
    }

    #[test]
    fn con_limite_sin_rutas() {
        let red = red();
        let resultados = ejecutar(&red, con_limite(&red, &[], 3));
        assert_eq!(resultados, []);
        assert_eq!(red.reloj(), 0);
    }

    #[test]
    fn con_limite_en_una_lista_larga() {
        let mut red = Red::new();
        let rutas: Vec<String> = (0..12).map(|i| format!("/f{i}")).collect();
        for (i, ruta) in rutas.iter().enumerate() {
            red = red.con(ruta, i * 10, (i % 4 + 1) as u64);
        }
        let rutas: Vec<&str> = rutas.iter().map(String::as_str).collect();
        let resultados = ejecutar(&red, con_limite(&red, &rutas, 3));
        assert_eq!(resultados, bytes(&(0..12).map(|i| i * 10).collect::<Vec<_>>()));
        assert_eq!((red.reloj(), red.maximo_en_vuelo()), (12, 3));
    }
}
