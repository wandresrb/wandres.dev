use practice::Cache;

/// Una caché de `lineas` líneas tras leer `n` direcciones separadas `paso` bytes.
fn recorrer(lineas: usize, n: u64, paso: u64) -> Cache {
    let mut c = Cache::nueva(lineas);
    for i in 0..n {
        c.leer(i * paso);
    }
    c
}

mod localidad_de_memoria {
    use super::*;

    #[test]
    fn ejemplo() {
        let mut c = Cache::nueva(4);
        assert!(!c.leer(0));
        assert!(c.leer(8));
        assert!(!c.leer(70));
        assert_eq!(c.fallos(), 2);
    }

    #[test]
    fn array_frente_a_lista() {
        // Un array: enteros de 4 bytes seguidos. Una lista: nodos separados 256 bytes.
        assert_eq!(recorrer(8, 1600, 4).fallos(), 100);
        assert_eq!(recorrer(8, 1600, 256).fallos(), 1600);
    }

    #[test]
    fn la_menos_reciente_sale() {
        let mut c = Cache::nueva(2);
        let aciertos: Vec<bool> = [0, 64, 0, 128, 64, 0].iter().map(|&d| c.leer(d)).collect();
        assert_eq!(aciertos, [false, false, true, false, false, false]);
    }
}
