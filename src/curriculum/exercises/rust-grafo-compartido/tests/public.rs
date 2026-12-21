use practice::Grafo;
use std::rc::Rc;

fn vecinos(g: &Grafo, nombre: &str) -> Vec<String> {
    let mut v = g.nodo(nombre).map(|n| n.vecinos()).unwrap_or_default();
    v.sort();
    v
}

fn cadena(n: usize) -> String {
    let mut texto = String::new();
    for i in 0..n {
        texto.push_str(&format!("n{i} -> n{}\n", (i + 1) % n));
    }
    texto
}

mod rust_box_y_rc {
    use super::*;

    #[test]
    fn lee_nodos_y_aristas() {
        let g = Grafo::desde_texto("a -> b, c\nb -> c\nd ->");
        assert_eq!(vecinos(&g, "a"), ["b", "c"]);
        assert_eq!(vecinos(&g, "b"), ["c"]);
        assert_eq!(vecinos(&g, "c"), Vec::<String>::new());
        assert!(g.nodo("d").is_some());
        assert!(g.nodo("e").is_none());
    }

    #[test]
    fn un_nodo_con_dos_padres_es_uno_solo() {
        let g = Grafo::desde_texto("a -> c\nb -> c");
        let c1 = g.nodo("c").unwrap();
        let c2 = g.nodo("c").unwrap();
        assert!(Rc::ptr_eq(&c1, &c2));
        assert_eq!(c1.nombre(), "c");
    }

    #[test]
    fn agregar_no_duplica() {
        let mut g = Grafo::desde_texto("a -> b");
        g.agregar("a");
        g.agregar("z");
        assert_eq!(g.alcanzables("z"), Vec::<String>::new());
        assert_eq!(vecinos(&g, "a"), ["b"]);
    }
}

mod rust_refcell {
    use super::*;

    #[test]
    fn conectar_se_ve_desde_otro_dueno() {
        let g = Grafo::desde_texto("a -> b\nc ->");
        let a = g.nodo("a").unwrap();
        g.conectar("a", "c");
        let mut v = a.vecinos();
        v.sort();
        assert_eq!(v, ["b", "c"]);
    }

    #[test]
    fn conectar_no_repite_aristas() {
        let g = Grafo::desde_texto("a -> b\na -> b");
        g.conectar("a", "b");
        assert_eq!(vecinos(&g, "a"), ["b"]);
    }

    #[test]
    fn conectar_con_un_nodo_que_no_existe_no_hace_nada() {
        let g = Grafo::desde_texto("a -> b");
        g.conectar("a", "x");
        g.conectar("x", "a");
        assert_eq!(vecinos(&g, "a"), ["b"]);
        assert!(g.nodo("x").is_none());
    }
}

mod rust_weak {
    use super::*;

    #[test]
    fn solo_el_grafo_es_dueno_de_cada_nodo() {
        let g = Grafo::desde_texto("a -> b, c\nb -> c\nc -> a");
        for nombre in ["a", "b", "c"] {
            let n = g.nodo(nombre).unwrap();
            assert_eq!((nombre, Rc::strong_count(&n)), (nombre, 2));
        }
    }

    #[test]
    fn un_ciclo_se_libera_con_el_grafo() {
        let g = Grafo::desde_texto("a -> b\nb -> a");
        let a = Rc::downgrade(&g.nodo("a").unwrap());
        let b = Rc::downgrade(&g.nodo("b").unwrap());
        drop(g);
        assert_eq!((a.upgrade().is_none(), b.upgrade().is_none()), (true, true));
    }

    #[test]
    fn alcanzables_sigue_los_ciclos() {
        let g = Grafo::desde_texto("a -> b\nb -> c\nc -> a\nd -> a");
        assert_eq!(g.alcanzables("a"), ["b", "c"]);
        assert_eq!(g.alcanzables("d"), ["a", "b", "c"]);
        assert_eq!(g.alcanzables("x"), Vec::<String>::new());
    }

    #[test]
    fn quitar_corta_las_aristas_hacia_el_nodo() {
        let mut g = Grafo::desde_texto("a -> b, d\nb -> c\nd -> c");
        g.quitar("b");
        assert!(g.nodo("b").is_none());
        assert_eq!(vecinos(&g, "a"), ["d"]);
        assert_eq!(g.alcanzables("a"), ["c", "d"]);
    }

    #[test]
    fn quitar_libera_el_nodo() {
        let mut g = Grafo::desde_texto("a -> b\nb -> a");
        let b = Rc::downgrade(&g.nodo("b").unwrap());
        g.quitar("b");
        assert!(b.upgrade().is_none());
        assert_eq!(g.alcanzables("a"), Vec::<String>::new());
    }

    #[test]
    fn un_grafo_grande_en_anillo() {
        let g = Grafo::desde_texto(&cadena(2000));
        assert_eq!(g.alcanzables("n0").len(), 1999);
        let n0 = Rc::downgrade(&g.nodo("n0").unwrap());
        drop(g);
        assert!(n0.upgrade().is_none());
    }
}
