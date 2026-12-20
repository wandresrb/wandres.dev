use practice::{Conexion, Servidor, block_on};

const CORPUS: &str = "# Rust
Rust revisa los préstamos al compilar.
En Rust un &str es un trozo prestado; rust no copia.

# Python
Python corre el programa línea por línea.
Rust y Python se llaman entre sí.
# C++
En C++ el que reserva memoria la libera.
# Go
Go tiene recolector de basura.
Rust no lo tiene: libera la memoria al salir del bloque.
";

fn pedir(servidor: &Servidor, peticion: &str) -> String {
    block_on(servidor.atender(Conexion::nueva(peticion, 2)))
}

fn es_error_con_motivo(respuesta: &str) -> bool {
    match respuesta.strip_prefix("ERROR ") {
        Some(motivo) => !motivo.trim().is_empty() && !motivo.contains('\n'),
        None => false,
    }
}

mod rust_proyecto_ordenes_y_errores {
    use super::*;

    #[test]
    fn buscar_responde_ok_y_los_resultados() {
        let servidor = Servidor::nuevo(CORPUS);
        assert_eq!(
            pedir(&servidor, "BUSCAR rust"),
            "OK 3\n3 Rust\n1 Go\n1 Python"
        );
    }

    #[test]
    fn buscar_con_varias_palabras() {
        let servidor = Servidor::nuevo(CORPUS);
        assert_eq!(pedir(&servidor, "BUSCAR memoria rust"), "OK 1\n2 Go");
    }

    #[test]
    fn buscar_sin_resultados() {
        let servidor = Servidor::nuevo(CORPUS);
        assert_eq!(pedir(&servidor, "BUSCAR java"), "OK 0");
    }

    #[test]
    fn cuantos_documentos() {
        let servidor = Servidor::nuevo(CORPUS);
        assert_eq!(pedir(&servidor, "DOCUMENTOS"), "OK 4");
        assert_eq!(pedir(&Servidor::nuevo(""), "DOCUMENTOS"), "OK 0");
    }

    #[test]
    fn una_orden_desconocida() {
        let servidor = Servidor::nuevo(CORPUS);
        let respuesta = pedir(&servidor, "BORRAR rust");
        assert!(es_error_con_motivo(&respuesta), "{respuesta:?}");
    }

    #[test]
    fn una_peticion_vacia() {
        let servidor = Servidor::nuevo(CORPUS);
        let respuesta = pedir(&servidor, "");
        assert!(es_error_con_motivo(&respuesta), "{respuesta:?}");
    }

    #[test]
    fn buscar_sin_consulta() {
        let servidor = Servidor::nuevo(CORPUS);
        let respuesta = pedir(&servidor, "BUSCAR");
        assert!(es_error_con_motivo(&respuesta), "{respuesta:?}");
    }
}

mod rust_proyecto_servidor_async {
    use super::*;

    #[test]
    fn atender_una_conexion() {
        let servidor = Servidor::nuevo(CORPUS);
        let respuesta = block_on(servidor.atender(Conexion::nueva("DOCUMENTOS", 5)));
        assert_eq!(respuesta, "OK 4");
    }

    #[test]
    fn el_rapido_no_espera_al_lento() {
        let servidor = Servidor::nuevo(CORPUS);
        let respuestas = servidor.atender_todas(vec![
            Conexion::nueva("BUSCAR rust", 5),
            Conexion::nueva("DOCUMENTOS", 0),
            Conexion::nueva("BUSCAR memoria", 2),
        ]);
        assert_eq!(
            respuestas,
            ["OK 4", "OK 2\n1 C++\n1 Go", "OK 3\n3 Rust\n1 Go\n1 Python"]
        );
    }

    #[test]
    fn a_igual_espera_el_orden_de_llegada() {
        let servidor = Servidor::nuevo(CORPUS);
        let respuestas = servidor.atender_todas(vec![
            Conexion::nueva("BUSCAR python", 3),
            Conexion::nueva("BUSCAR libera", 3),
            Conexion::nueva("DOCUMENTOS", 3),
        ]);
        assert_eq!(respuestas, ["OK 1\n2 Python", "OK 2\n1 C++\n1 Go", "OK 4"]);
    }

    #[test]
    fn un_error_tampoco_espera() {
        let servidor = Servidor::nuevo(CORPUS);
        let respuestas = servidor.atender_todas(vec![
            Conexion::nueva("DOCUMENTOS", 4),
            Conexion::nueva("HOLA", 1),
        ]);
        assert!(es_error_con_motivo(&respuestas[0]), "{:?}", respuestas[0]);
        assert_eq!(respuestas[1], "OK 4");
    }

    #[test]
    fn sin_conexiones() {
        let servidor = Servidor::nuevo(CORPUS);
        assert_eq!(servidor.atender_todas(Vec::new()), Vec::<String>::new());
    }

    #[test]
    fn mil_clientes() {
        let servidor = Servidor::nuevo(CORPUS);
        let conexiones = (0..1000)
            .map(|i| {
                let peticion = if i % 2 == 0 {
                    "DOCUMENTOS"
                } else {
                    "BUSCAR python"
                };
                Conexion::nueva(peticion, (i % 10) as u32)
            })
            .collect();
        let respuestas = servidor.atender_todas(conexiones);
        assert_eq!(respuestas.len(), 1000);
        assert!(respuestas[..100].iter().all(|r| r == "OK 4"));
        assert!(respuestas[100..200].iter().all(|r| r == "OK 1\n2 Python"));
    }
}
