use practice::{altura, mayor, suma, Arbol};

/// Lee un árbol en preorden: `.` es vacío y `n` es un nodo con sus dos hijos.
/// Por ejemplo, `n.n..` es un nodo sin hijo izquierdo y con un hijo derecho.
fn arbol(texto: &str) -> Arbol {
    fn leer(t: &mut std::str::Chars<'_>) -> Arbol {
        match t.next().expect("árbol incompleto") {
            '.' => Arbol::Vacio,
            'n' => {
                let izq = leer(t);
                let der = leer(t);
                Arbol::Nodo(Box::new(izq), Box::new(der))
            }
            c => panic!("símbolo inesperado: {c}"),
        }
    }
    leer(&mut texto.chars())
}

mod recursion {
    use super::*;

    #[test]
    fn suma_desde_cero() {
        assert_eq!(suma(&[4, 7, 2], 0), 13);
    }

    #[test]
    fn suma_desde_en_medio() {
        assert_eq!(suma(&[4, 7, 2], 1), 9);
        assert_eq!(suma(&[4, 7, 2], 3), 0);
    }

    #[test]
    fn mayor_negativos() {
        assert_eq!(mayor(&[-4, -7], 0), -4);
    }

    #[test]
    fn mayor_desde_i() {
        assert_eq!(mayor(&[3, 9, 2], 2), 2);
        assert_eq!(mayor(&[3, 9, 2], 0), 9);
    }

    #[test]
    fn altura_pequena() {
        assert_eq!(altura(&arbol(".")), 0);
        assert_eq!(altura(&arbol("n..")), 1);
    }

    #[test]
    fn altura_rama_derecha() {
        assert_eq!(altura(&arbol("n.n.n..")), 3);
        assert_eq!(altura(&arbol("nn..n.n..")), 3);
    }
}
