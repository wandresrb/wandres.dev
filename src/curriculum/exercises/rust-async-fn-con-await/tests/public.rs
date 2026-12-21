use practice::pagina_con_imagen;
use practice::sim::{Servidor, ejecutar};

fn servidor() -> Servidor {
    Servidor::new()
        .con("/inicio", "<h1>Hola</h1>", Some("/logo.png"), 2)
        .con("/logo.png", "PNG-0123456789", None, 3)
        .con("/texto", "solo texto", None, 1)
        .con("/rota", "<p>sin logo</p>", Some("/falta.png"), 1)
}

mod rust_future_y_poll {
    use super::*;

    #[test]
    fn pagina_sin_imagen() {
        let s = servidor();
        let (bytes, _) = ejecutar(pagina_con_imagen(&s, "/texto"));
        assert_eq!(bytes, Some(10));
        assert_eq!(s.bitacora(), ["pedir /texto", "anotar /texto"]);
    }

    #[test]
    fn pagina_con_su_imagen() {
        let s = servidor();
        let (bytes, _) = ejecutar(pagina_con_imagen(&s, "/inicio"));
        assert_eq!(bytes, Some(13 + 14));
        assert_eq!(
            s.bitacora(),
            ["pedir /inicio", "pedir /logo.png", "anotar /inicio"]
        );
    }

    #[test]
    fn imagen_que_no_existe() {
        let s = servidor();
        let (bytes, _) = ejecutar(pagina_con_imagen(&s, "/rota"));
        assert_eq!(bytes, Some(15));
        assert_eq!(
            s.bitacora(),
            ["pedir /rota", "pedir /falta.png", "anotar /rota"]
        );
    }

    #[test]
    fn pagina_que_no_existe() {
        let s = servidor();
        let (bytes, _) = ejecutar(pagina_con_imagen(&s, "/nada"));
        assert_eq!(bytes, None);
        assert_eq!(s.bitacora(), ["pedir /nada"]);
    }

    #[test]
    fn nada_pasa_sin_poll() {
        let s = servidor();
        let futuro = pagina_con_imagen(&s, "/inicio");
        assert_eq!(s.bitacora(), Vec::<String>::new());
        drop(futuro);
        assert_eq!(s.bitacora(), Vec::<String>::new());
    }

    #[test]
    fn cada_espera_devuelve_pending_hacia_arriba() {
        let s = servidor();
        let (_, vueltas) = ejecutar(pagina_con_imagen(&s, "/inicio"));
        assert_eq!(vueltas, 2 + 3 + 1 + 1);
    }
}
