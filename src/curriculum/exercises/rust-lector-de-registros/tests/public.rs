use practice::{Lector, Registro, de_nivel, mensaje_mas_largo};

const REGISTRO: &str = "INFO red: conectado a 10.0.0.2
WARN disco: 91% usado

# reinicio manual
ERROR red: sin respuesta de 10.0.0.2
DEBUG cache: 30 entradas
ERROR sin dos puntos
INFO auth: sesión abierta: ada
";

fn registro<'a>(nivel: &'a str, origen: &'a str, mensaje: &'a str) -> Registro<'a> {
    Registro {
        nivel,
        origen,
        mensaje,
    }
}

fn todos(texto: &str) -> Vec<Registro<'_>> {
    let mut lector = Lector::nuevo(texto);
    let mut lista = Vec::new();
    while let Some(r) = lector.siguiente() {
        lista.push(r);
    }
    lista
}

mod rust_structs_con_referencias {
    use super::*;

    #[test]
    fn lee_una_linea() {
        let mut lector = Lector::nuevo("INFO red: conectado");
        assert_eq!(
            lector.siguiente(),
            Some(registro("INFO", "red", "conectado"))
        );
        assert_eq!(lector.siguiente(), None);
    }

    #[test]
    fn lee_el_registro_de_ejemplo() {
        assert_eq!(
            todos(REGISTRO),
            [
                registro("INFO", "red", "conectado a 10.0.0.2"),
                registro("WARN", "disco", "91% usado"),
                registro("ERROR", "red", "sin respuesta de 10.0.0.2"),
                registro("INFO", "auth", "sesión abierta: ada"),
            ]
        );
    }

    #[test]
    fn salta_lo_que_no_es_un_registro() {
        let texto = "\n   \n# comentario\nDEBUG cache: lleno\ninfo red: minúsculas\nERROR sin dos puntos\nWARN : sin origen\nERROR dos palabras: no\nWARN disco: casi lleno";
        assert_eq!(todos(texto), [registro("WARN", "disco", "casi lleno")]);
    }

    #[test]
    fn recorta_espacios_y_retornos() {
        let texto = "WARN disco:   91% usado  \r\nINFO red: ok\r\n";
        assert_eq!(
            todos(texto),
            [
                registro("WARN", "disco", "91% usado"),
                registro("INFO", "red", "ok"),
            ]
        );
    }

    #[test]
    fn la_ultima_linea_sin_salto() {
        assert_eq!(
            todos("INFO a: uno\nINFO b: dos"),
            [registro("INFO", "a", "uno"), registro("INFO", "b", "dos"),]
        );
    }

    #[test]
    fn texto_vacio() {
        assert_eq!(todos(""), []);
    }

    #[test]
    fn apunta_dentro_del_texto() {
        let texto = String::from("ERROR red: caída");
        let r = Lector::nuevo(&texto).siguiente().unwrap();
        let rango = texto.as_bytes().as_ptr_range();
        assert_eq!(rango.contains(&r.mensaje.as_ptr()), true);
        assert_eq!(rango.contains(&r.origen.as_ptr()), true);
    }
}

mod rust_elision_de_vidas {
    use super::*;

    #[test]
    fn dos_registros_a_la_vez() {
        let mut lector = Lector::nuevo(REGISTRO);
        let primero = lector.siguiente();
        let segundo = lector.siguiente();
        assert_eq!(
            primero,
            Some(registro("INFO", "red", "conectado a 10.0.0.2"))
        );
        assert_eq!(segundo, Some(registro("WARN", "disco", "91% usado")));
    }

    #[test]
    fn los_registros_sobreviven_al_lector() {
        let texto = String::from("ERROR red: caída\nINFO red: vuelta");
        let mut guardados = Vec::new();
        {
            let mut lector = Lector::nuevo(&texto);
            while let Some(r) = lector.siguiente() {
                guardados.push(r);
            }
        }
        assert_eq!(
            guardados,
            [
                registro("ERROR", "red", "caída"),
                registro("INFO", "red", "vuelta"),
            ]
        );
    }
}

mod rust_anotar_vidas {
    use super::*;

    #[test]
    fn filtra_por_nivel() {
        assert_eq!(
            de_nivel(REGISTRO, "ERROR"),
            [registro("ERROR", "red", "sin respuesta de 10.0.0.2")]
        );
        assert_eq!(de_nivel(REGISTRO, "DEBUG"), []);
    }

    #[test]
    fn el_nivel_puede_morir_antes() {
        let texto = String::from(REGISTRO);
        let avisos;
        {
            let nivel = String::from("WARN");
            avisos = de_nivel(&texto, &nivel);
        }
        assert_eq!(avisos, [registro("WARN", "disco", "91% usado")]);
    }

    #[test]
    fn el_mensaje_mas_largo() {
        assert_eq!(
            mensaje_mas_largo(REGISTRO),
            Some("sin respuesta de 10.0.0.2")
        );
        assert_eq!(mensaje_mas_largo("DEBUG x: nada"), None);
    }

    #[test]
    fn con_empate_gana_el_primero() {
        assert_eq!(mensaje_mas_largo("INFO a: uno\nWARN b: dos"), Some("uno"));
    }
}
