use practice::sumar_en_dos_hilos;
use std::thread;

fn sumas(numeros: &[i64]) -> (i64, i64) {
    let (a, b) = sumar_en_dos_hilos(numeros);
    (a.suma, b.suma)
}

mod rust_hilos_y_send_sync {
    use super::*;

    #[test]
    fn suma_cada_mitad() {
        let numeros: Vec<i64> = (1..=10).collect();
        assert_eq!(sumas(&numeros), (15, 40));
    }

    #[test]
    fn con_largo_impar_la_derecha_lleva_uno_mas() {
        assert_eq!(sumas(&[1, 2, 3]), (1, 5));
    }

    #[test]
    fn un_solo_numero() {
        assert_eq!(sumas(&[7]), (0, 7));
    }

    #[test]
    fn sin_numeros() {
        assert_eq!(sumas(&[]), (0, 0));
    }

    #[test]
    fn con_negativos() {
        assert_eq!(sumas(&[-4, 9, -1, 2]), (5, 1));
    }

    #[test]
    fn un_millon() {
        let numeros: Vec<i64> = (1..=1_000_000).collect();
        let (a, b) = sumas(&numeros);
        assert_eq!(a + b, 500_000_500_000);
    }

    #[test]
    fn ninguna_mitad_en_el_hilo_que_llama() {
        let aqui = thread::current().id();
        let (a, b) = sumar_en_dos_hilos(&[1, 2, 3, 4]);
        assert_eq!((a.hilo == aqui, b.hilo == aqui), (false, false));
    }

    #[test]
    fn cada_mitad_en_un_hilo_distinto() {
        let (a, b) = sumar_en_dos_hilos(&[1, 2, 3, 4]);
        assert_eq!(a.hilo == b.hilo, false);
    }

    #[test]
    fn el_vector_sigue_siendo_de_quien_llama() {
        let numeros = vec![5, 5, 5, 5];
        let primera = sumas(&numeros);
        let segunda = sumas(&numeros);
        assert_eq!((primera, segunda, numeros.len()), ((10, 10), (10, 10), 4));
    }
}
