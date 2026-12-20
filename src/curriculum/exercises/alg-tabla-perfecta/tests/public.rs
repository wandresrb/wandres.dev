use practice::Tabla;

/// Las claves `inicio, inicio + paso, …`, `cuantas` veces.
fn progresion(inicio: u64, paso: u64, cuantas: u64) -> Vec<u64> {
    (0..cuantas).map(|i| inicio + paso * i).collect()
}

/// Las `x` de `0..tope` que la tabla dice tener.
fn presentes(t: &Tabla, tope: u64) -> Vec<u64> {
    (0..tope).filter(|&x| t.esta(x)).collect()
}

mod hashing_universal {
    use super::*;

    #[test]
    fn una_clave() {
        let t = Tabla::construir(&[5]);
        assert_eq!(t.espacio(), 1);
        assert_eq!(t.intentos(), 2);
        assert!(t.esta(5));
        assert!(!t.esta(6));
    }

    #[test]
    fn vacia() {
        let t = Tabla::construir(&[]);
        assert_eq!(t.espacio(), 0);
        assert_eq!(t.intentos(), 0);
        assert!(!t.esta(1));
    }

    #[test]
    fn ocho() {
        let t = Tabla::construir(&[1, 6, 8, 11, 14, 23, 31, 40]);
        assert_eq!(t.espacio(), 14);
        assert_eq!(t.intentos(), 6);
        assert!(t.esta(14));
        assert!(!t.esta(15));
    }

    #[test]
    fn treinta() {
        let t = Tabla::construir(&progresion(1, 3, 30));
        assert_eq!(t.espacio(), 40);
        assert_eq!(t.intentos(), 28);
        assert!(t.esta(4));
        assert!(!t.esta(5));
        assert!(!t.esta(6));
        assert!(t.esta(88));
    }

    #[test]
    fn no_esta_en_celda_ocupada() {
        let t = Tabla::construir(&[7, 8]);
        assert_eq!(presentes(&t, 40), [7, 8]);
    }

    #[test]
    fn cien() {
        // Las claves son i² + 2, para i de 0 a 99.
        let claves: Vec<u64> = (0..100).map(|i| i * i + 2).collect();
        let t = Tabla::construir(&claves);
        assert_eq!(t.espacio(), 194);
        assert_eq!(t.intentos(), 75);
    }

    #[test]
    fn varios_tamanos() {
        // (claves, espacio, intentos) para las claves 1, 8, 15, 22, …
        let esperado = [
            (10, 18, 7),
            (20, 34, 16),
            (40, 44, 41),
            (60, 70, 57),
            (80, 166, 62),
            (120, 136, 114),
            (150, 214, 129),
        ];
        let obtenido: Vec<(u64, u64, u64)> = esperado
            .iter()
            .map(|&(cuantas, _, _)| {
                let t = Tabla::construir(&progresion(1, 7, cuantas));
                (cuantas, t.espacio(), t.intentos())
            })
            .collect();
        assert_eq!(obtenido, esperado);
    }
}
