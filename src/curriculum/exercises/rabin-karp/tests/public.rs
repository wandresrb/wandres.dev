use practice::Buscador;

/// Las posiciones donde `patron` aparece en `texto`.
fn busca(b: &mut Buscador, texto: &str, patron: &str) -> Vec<usize> {
    b.buscar(texto.as_bytes(), patron.as_bytes())
}

mod hashing_de_cadenas {
    use super::*;

    #[test]
    fn ejemplo() {
        let mut b = Buscador::nuevo(256, 101);
        assert_eq!(busca(&mut b, "abracadabra", "abra"), [0, 7]);
        assert_eq!(busca(&mut b, "abc", "xyz"), []);
    }

    #[test]
    fn colisiones() {
        let mut b = Buscador::nuevo(2, 2);
        assert_eq!(busca(&mut b, "abca", "ba"), []);
        assert_eq!(busca(&mut b, "abab", "ba"), [1]);
    }

    #[test]
    fn hash() {
        let b = Buscador::nuevo(10, 101);
        assert_eq!(b.hash(b"abc"), 73);
    }
}
