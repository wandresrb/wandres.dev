use practice::{recoger, sumas_por_lista};
use std::sync::mpsc::{self, RecvTimeoutError};
use std::thread;
use std::time::Duration;

fn a_tiempo<T: Send + 'static>(f: impl FnOnce() -> T + Send + 'static) -> Result<T, &'static str> {
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        let _ = tx.send(f());
    });
    rx.recv_timeout(Duration::from_secs(5))
        .map_err(|e| match e {
            RecvTimeoutError::Timeout => "no terminó en 5 segundos: el canal nunca se cerró",
            RecvTimeoutError::Disconnected => "la función entró en pánico",
        })
}

fn recoger_ordenado(listas: Vec<Vec<u32>>) -> Result<Vec<u32>, &'static str> {
    a_tiempo(move || {
        let mut v = recoger(listas);
        v.sort();
        v
    })
}

fn entre(v: &[u32], desde: u32, hasta: u32) -> Vec<u32> {
    v.iter().copied().filter(|n| (desde..=hasta).contains(n)).collect()
}

mod rust_canales {
    use super::*;

    #[test]
    fn llegan_todos_los_numeros() {
        let listas = vec![vec![3, 1, 4], vec![10, 20], vec![7]];
        assert_eq!(recoger_ordenado(listas), Ok(vec![1, 3, 4, 7, 10, 20]));
    }

    #[test]
    fn una_sola_lista() {
        assert_eq!(recoger_ordenado(vec![vec![5, 5]]), Ok(vec![5, 5]));
    }

    #[test]
    fn sin_listas_el_canal_se_cierra_enseguida() {
        assert_eq!(recoger_ordenado(vec![]), Ok(vec![]));
    }

    #[test]
    fn una_lista_vacia_no_estorba() {
        assert_eq!(recoger_ordenado(vec![vec![], vec![8], vec![]]), Ok(vec![8]));
    }

    #[test]
    fn cada_lista_llega_en_su_orden() {
        let listas = vec![
            (1..=300).collect(),
            (1001..=1300).collect(),
            (2001..=2300).collect(),
        ];
        let llegada = a_tiempo(move || recoger(listas)).unwrap_or_default();
        assert_eq!(
            (
                entre(&llegada, 1, 300),
                entre(&llegada, 1001, 1300),
                entre(&llegada, 2001, 2300),
            ),
            (
                (1..=300).collect(),
                (1001..=1300).collect(),
                (2001..=2300).collect(),
            )
        );
    }

    #[test]
    fn suma_cada_lista() {
        let listas = vec![vec![1, 2, 3], vec![10], vec![]];
        assert_eq!(a_tiempo(move || sumas_por_lista(listas)), Ok(vec![6, 10, 0]));
    }

    #[test]
    fn sumas_sin_desbordar() {
        let listas = vec![vec![u32::MAX, u32::MAX], vec![1]];
        assert_eq!(
            a_tiempo(move || sumas_por_lista(listas)),
            Ok(vec![2 * u64::from(u32::MAX), 1])
        );
    }

    #[test]
    fn sumas_en_el_orden_de_las_listas_aunque_la_primera_tarde_mas() {
        let larga: Vec<u32> = (0..3_000_000).map(|n| n % 7).collect();
        let suma_larga: u64 = larga.iter().map(|&n| u64::from(n)).sum();
        let listas = vec![larga, vec![1], vec![2], vec![3]];
        assert_eq!(
            a_tiempo(move || sumas_por_lista(listas)),
            Ok(vec![suma_larga, 1, 2, 3])
        );
    }
}
