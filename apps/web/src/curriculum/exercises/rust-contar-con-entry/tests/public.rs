use practice::contar_votos;
use std::collections::HashMap;

fn tabla(pares: &[(&str, usize)]) -> HashMap<String, usize> {
    let mut t = HashMap::new();
    for (nombre, n) in pares {
        t.insert(nombre.to_string(), *n);
    }
    t
}

mod rust_vec_y_hashmap {
    use super::*;

    #[test]
    fn sin_votos() {
        assert_eq!(contar_votos(&[]), tabla(&[]));
    }

    #[test]
    fn un_voto() {
        assert_eq!(contar_votos(&["Ana"]), tabla(&[("Ana", 1)]));
    }

    #[test]
    fn votos_repetidos() {
        assert_eq!(
            contar_votos(&["Ana", "Luis", "Ana", "Eva", "Ana", "Luis"]),
            tabla(&[("Ana", 3), ("Luis", 2), ("Eva", 1)])
        );
    }

    #[test]
    fn mayusculas_cuentan_aparte() {
        assert_eq!(
            contar_votos(&["Ana", "ana", "Ana"]),
            tabla(&[("Ana", 2), ("ana", 1)])
        );
    }
}
