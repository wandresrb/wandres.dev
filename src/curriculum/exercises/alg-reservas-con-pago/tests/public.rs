use practice::{mas_pago, mas_reservas, triangulo};

/// Los pedidos `(inicio, fin, pago)` del ejemplo del tema.
const SEIS: [(i32, i32, i32); 6] = [
    (1, 4, 3),
    (3, 5, 5),
    (0, 6, 8),
    (5, 7, 4),
    (4, 9, 7),
    (7, 10, 3),
];

/// Un triángulo de números dado fila por fila.
fn filas(f: &[&[i32]]) -> Vec<Vec<i32>> {
    f.iter().map(|fila| fila.to_vec()).collect()
}

mod elegir_estrategia {
    use super::*;

    #[test]
    fn seis_reservas() {
        assert_eq!(mas_reservas(&SEIS), 3);
    }

    #[test]
    fn seis_con_pago() {
        assert_eq!(mas_pago(&SEIS), 12);
    }

    #[test]
    fn el_largo_paga_mas() {
        assert_eq!(mas_pago(&[(0, 3, 2), (4, 7, 2), (1, 6, 9)]), 9);
    }

    #[test]
    fn el_caro_no_basta() {
        assert_eq!(mas_pago(&[(0, 3, 5), (4, 7, 5), (1, 6, 9)]), 10);
    }

    #[test]
    fn se_tocan() {
        let pedidos = [(1, 4, 2), (4, 6, 3)];
        assert_eq!(mas_pago(&pedidos), 5);
        assert_eq!(mas_reservas(&pedidos), 2);
    }

    #[test]
    fn sin_pedidos() {
        assert_eq!(mas_pago(&[]), 0);
        assert_eq!(mas_reservas(&[]), 0);
    }

    #[test]
    fn triangulo_pequeno() {
        assert_eq!(triangulo(&filas(&[&[9], &[2, 1], &[4, 8, 9]])), 15);
        assert_eq!(triangulo(&filas(&[&[5]])), 5);
    }

    #[test]
    fn triangulo_de_seis_filas() {
        let t = filas(&[
            &[9],
            &[2, 1],
            &[4, 8, 9],
            &[7, 6, 8, 8],
            &[6, 5, 4, 3, 4],
            &[2, 5, 9, 8, 6, 8],
        ]);
        assert_eq!(triangulo(&t), 30);
    }
}
