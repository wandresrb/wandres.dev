use practice::{Opcion, cruce, mejor, mes, total};

fn opcion(nombre: &str, inicial: i64, fijo: i64, por_millon: i64) -> Opcion {
    Opcion { nombre: nombre.to_string(), inicial, fijo, por_millon }
}

mod restricciones_reales {
    use super::*;

    #[test]
    fn total() {
        let dijkstra = opcion("dijkstra", 4000, 200, 5);
        assert_eq!(practice::total(&dijkstra, 36, 100), 29200);
        let prepro = opcion("prepro", 40000, 1200, 1);
        assert_eq!(practice::total(&prepro, 36, 100), 86800);
    }

    #[test]
    fn mejor() {
        let opciones = [opcion("dijkstra", 4000, 200, 5), opcion("prepro", 40000, 1200, 1)];
        assert_eq!(practice::mejor(&opciones, 36, 100), "dijkstra");
        assert_eq!(practice::mejor(&opciones, 36, 1000), "prepro");
    }

    #[test]
    fn empate() {
        let opciones = [opcion("dijkstra", 4000, 200, 5), opcion("prepro", 40000, 1200, 1)];
        assert_eq!(practice::mejor(&opciones, 36, 500), "dijkstra");
    }

    #[test]
    fn cruce() {
        let dijkstra = opcion("dijkstra", 4000, 200, 5);
        let prepro = opcion("prepro", 40000, 1200, 1);
        assert_eq!(practice::cruce(&dijkstra, &prepro, 36), Some(500));
    }

    #[test]
    fn mes() {
        let dijkstra = opcion("dijkstra", 4000, 200, 5);
        let prepro = opcion("prepro", 40000, 1200, 1);
        assert_eq!(practice::mes(&dijkstra, &prepro, 1000), Some(12));
        assert_eq!(practice::mes(&dijkstra, &prepro, 10), None);
    }

    #[test]
    fn redondeo() {
        let c = opcion("c", 2000, 1000, 2);
        let d = opcion("d", 30000, 500, 1);
        assert_eq!(practice::cruce(&c, &d, 24), Some(667));
        assert_eq!(practice::mes(&c, &d, 1000), Some(19));
    }

    #[test]
    fn ya_es_mas_barata() {
        let a = opcion("a", 100, 10, 1);
        let b = opcion("b", 50, 5, 1);
        assert_eq!(practice::cruce(&a, &b, 12), Some(0));
        assert_eq!(practice::mes(&a, &b, 3), Some(0));
    }

    #[test]
    fn sin_cruce() {
        let a = opcion("a", 100, 10, 1);
        let b = opcion("b", 200, 20, 1);
        assert_eq!(practice::cruce(&a, &b, 12), None);
        assert_eq!(practice::mes(&a, &b, 5), None);
    }

    #[test]
    fn cero_meses() {
        let prepro = opcion("prepro", 40000, 1200, 1);
        assert_eq!(practice::total(&prepro, 0, 500), 40000);
    }

    #[test]
    fn gana_la_unitaria_cara() {
        let opciones = [opcion("barata", 0, 10, 1), opcion("cara", 1000, 9000, 0)];
        assert_eq!(practice::mejor(&opciones, 12, 5), "barata");
    }

    #[test]
    fn gran_volumen() {
        let a = opcion("a", 0, 0, 3);
        let b = opcion("b", 900000000000000, 0, 1);
        assert_eq!(practice::cruce(&a, &b, 1), Some(450000000000000));
    }
}
