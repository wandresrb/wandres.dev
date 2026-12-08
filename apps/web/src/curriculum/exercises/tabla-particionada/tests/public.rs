use practice::Tabla;

mod memoria_no_uniforme {
    use super::*;

    #[test]
    fn basico() {
        let t = Tabla::nueva(4);
        t.sumar(1, 5);
        t.sumar(1, 2);
        assert_eq!(t.leer(1), 7);
        assert_eq!(t.leer(9), 0);
        assert_eq!(t.total(), 7);
        assert_eq!(t.tocadas(), 8);
    }

    #[test]
    fn reparto() {
        let t = Tabla::nueva(16);
        let partes: Vec<usize> = (0..4).map(|k| t.particion(k)).collect();
        assert_eq!(partes, [15, 1, 14, 13]);
    }

    #[test]
    fn carrera() {
        // 4 hilos suman 10 000 veces cada uno; no se puede perder ninguna suma.
        let t = Tabla::nueva(8);
        std::thread::scope(|s| {
            for i in 0..4 {
                let t = &t;
                s.spawn(move || {
                    for j in 0..10_000 {
                        t.sumar(i * 1000 + j % 7, 1);
                    }
                });
            }
        });
        assert_eq!(t.total(), 40_000);
    }
}
