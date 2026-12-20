use practice::Pedido;

fn pagado(numero: u32) -> Pedido {
    let mut p = Pedido::nuevo(numero);
    p.pagar();
    p
}

fn enviado(numero: u32, guia: &str) -> Pedido {
    let mut p = pagado(numero);
    p.enviar(guia);
    p
}

mod rust_structs_y_metodos {
    use super::*;

    #[test]
    fn un_pedido_nuevo_espera_el_pago() {
        let p = Pedido::nuevo(7);
        assert_eq!(p.resumen(), "pedido 7: pendiente de pago");
        assert_eq!(p.rechazados(), 0);
    }

    #[test]
    fn cada_pedido_lleva_su_numero() {
        let a = Pedido::nuevo(1);
        let b = pagado(2);
        assert_eq!(a.resumen(), "pedido 1: pendiente de pago");
        assert_eq!(b.resumen(), "pedido 2: pagado");
    }

    #[test]
    fn cuenta_los_eventos_rechazados() {
        let mut p = Pedido::nuevo(3);
        assert_eq!(p.entregar(), false);
        assert_eq!(p.enviar("AB-1"), false);
        assert_eq!(p.pagar(), true);
        assert_eq!(p.pagar(), false);
        assert_eq!(p.rechazados(), 3);
    }
}

mod rust_enums_y_exhaustividad {
    use super::*;

    #[test]
    fn el_camino_completo() {
        let mut p = Pedido::nuevo(10);
        assert_eq!(p.pagar(), true);
        assert_eq!(p.enviar("AB-123"), true);
        assert_eq!(p.resumen(), "pedido 10: enviado con la guía AB-123");
        assert_eq!(p.entregar(), true);
        assert_eq!(p.resumen(), "pedido 10: entregado");
        assert_eq!(p.rechazados(), 0);
    }

    #[test]
    fn no_se_envia_sin_pagar() {
        let mut p = Pedido::nuevo(11);
        assert_eq!(p.enviar("AB-9"), false);
        assert_eq!(p.resumen(), "pedido 11: pendiente de pago");
    }

    #[test]
    fn no_se_entrega_sin_enviar() {
        let mut p = pagado(12);
        assert_eq!(p.entregar(), false);
        assert_eq!(p.resumen(), "pedido 12: pagado");
    }

    #[test]
    fn se_cancela_antes_de_pagar() {
        let mut p = Pedido::nuevo(13);
        assert_eq!(p.cancelar("cambió de idea"), true);
        assert_eq!(p.resumen(), "pedido 13: cancelado (cambió de idea)");
    }

    #[test]
    fn se_cancela_despues_de_pagar() {
        let mut p = pagado(14);
        assert_eq!(p.cancelar("sin stock"), true);
        assert_eq!(p.resumen(), "pedido 14: cancelado (sin stock)");
    }

    #[test]
    fn lo_enviado_ya_no_se_cancela() {
        let mut p = enviado(15, "CD-4");
        assert_eq!(p.cancelar("tarde"), false);
        assert_eq!(p.resumen(), "pedido 15: enviado con la guía CD-4");
    }

    #[test]
    fn entregado_es_final() {
        let mut p = enviado(16, "EF-5");
        p.entregar();
        assert_eq!(p.pagar(), false);
        assert_eq!(p.enviar("EF-6"), false);
        assert_eq!(p.entregar(), false);
        assert_eq!(p.cancelar("tarde"), false);
        assert_eq!(p.resumen(), "pedido 16: entregado");
        assert_eq!(p.rechazados(), 4);
    }

    #[test]
    fn cancelado_es_final() {
        let mut p = Pedido::nuevo(17);
        p.cancelar("duplicado");
        assert_eq!(p.pagar(), false);
        assert_eq!(p.enviar("GH-7"), false);
        assert_eq!(p.entregar(), false);
        assert_eq!(p.cancelar("otra vez"), false);
        assert_eq!(p.resumen(), "pedido 17: cancelado (duplicado)");
        assert_eq!(p.rechazados(), 4);
    }
}

mod rust_option {
    use super::*;

    #[test]
    fn sin_enviar_no_hay_guia() {
        assert_eq!(Pedido::nuevo(20).guia(), None);
        assert_eq!(pagado(21).guia(), None);
    }

    #[test]
    fn enviado_tiene_su_guia() {
        assert_eq!(enviado(22, "IJ-8").guia(), Some("IJ-8"));
    }

    #[test]
    fn entregado_ya_no_muestra_guia() {
        let mut p = enviado(23, "KL-9");
        p.entregar();
        assert_eq!(p.guia(), None);
    }

    #[test]
    fn un_envio_rechazado_no_deja_guia() {
        let mut p = Pedido::nuevo(24);
        p.enviar("MN-1");
        assert_eq!(p.guia(), None);
    }
}
