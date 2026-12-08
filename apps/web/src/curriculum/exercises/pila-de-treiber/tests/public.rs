use practice::Pila;

/// `hilos` hilos meten y sacan `vueltas` veces cada uno. Devuelve
/// (suma de lo metido, suma de lo sacado), vaciando al final lo que quede.
fn correr_hilos(hilos: i64, vueltas: i64) -> (i64, i64) {
    let pila = Pila::default();
    let (mut metido, mut sacado) = (0, 0);
    std::thread::scope(|s| {
        let trabajos: Vec<_> = (0..hilos)
            .map(|i| {
                let pila = &pila;
                s.spawn(move || {
                    let (mut metido, mut sacado) = (0, 0);
                    for _ in 0..vueltas {
                        pila.push(i + 1);
                        metido += i + 1;
                        sacado += pila.pop().unwrap_or(0);
                    }
                    (metido, sacado)
                })
            })
            .collect();
        for t in trabajos {
            let (m, s) = t.join().unwrap();
            metido += m;
            sacado += s;
        }
    });
    while let Some(v) = pila.pop() {
        sacado += v;
    }
    assert_eq!(pila.pop(), None);
    (metido, sacado)
}

mod pila_sin_bloqueo {
    use super::*;

    #[test]
    fn secuencial() {
        let p = Pila::default();
        p.push(1);
        p.push(2);
        assert_eq!(p.pop(), Some(2));
        assert_eq!(p.pop(), Some(1));
        assert_eq!(p.pop(), None);
    }

    #[test]
    fn carrera() {
        let (metido, sacado) = correr_hilos(4, 20_000);
        assert_eq!(sacado, metido);
    }
}
