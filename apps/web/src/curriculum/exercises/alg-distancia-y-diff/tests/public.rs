use practice::{Op, diff, distancia};

/// Las operaciones del diff escritas como `c:x` (copiar), `s:x:y` (sustituir `x` por `y`),
/// `b:x` (borrar) e `i:y` (insertar), separadas por espacios.
fn escribir(ops: &[Op]) -> String {
    let letra = |c: u8| c as char;
    ops.iter()
        .map(|op| match *op {
            Op::Copiar(x) => format!("c:{}", letra(x)),
            Op::Sustituir(x, y) => format!("s:{}:{}", letra(x), letra(y)),
            Op::Borrar(x) => format!("b:{}", letra(x)),
            Op::Insertar(y) => format!("i:{}", letra(y)),
        })
        .collect::<Vec<_>>()
        .join(" ")
}

mod distancia_de_edicion {
    use super::*;

    #[test]
    fn vacias() {
        assert_eq!(distancia(b"", b""), 0);
        assert_eq!(escribir(&diff(b"", b"")), "");
        assert_eq!(distancia(b"abc", b""), 3);
        assert_eq!(escribir(&diff(b"abc", b"")), "b:a b:b b:c");
        assert_eq!(distancia(b"", b"ab"), 2);
        assert_eq!(escribir(&diff(b"", b"ab")), "i:a i:b");
    }

    #[test]
    fn desplazamiento() {
        assert_eq!(distancia(b"marco", b"arco"), 1);
        assert_eq!(escribir(&diff(b"marco", b"arco")), "b:m c:a c:r c:c c:o");
    }

    #[test]
    fn ejemplo_del_tema() {
        assert_eq!(distancia(b"casa", b"asas"), 2);
        assert_eq!(escribir(&diff(b"casa", b"asas")), "b:c c:a c:s c:a i:s");
    }

    #[test]
    fn sustituir() {
        assert_eq!(distancia(b"sol", b"sal"), 1);
        assert_eq!(escribir(&diff(b"sol", b"sal")), "c:s s:o:a c:l");
    }

    #[test]
    fn largo() {
        assert_eq!(distancia(b"cantar", b"encanto"), 4);
        assert_eq!(escribir(&diff(b"cantar", b"encanto")), "i:e i:n c:c c:a c:n c:t b:a s:r:o");
    }
}
