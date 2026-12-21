use std::sync::mpsc;
use std::thread;

pub fn recoger(listas: Vec<Vec<u32>>) -> Vec<u32> {
    let (tx, rx) = mpsc::channel();
    for lista in listas {
        let tx = tx.clone();
        thread::spawn(move || {
            for n in lista {
                tx.send(n).unwrap();
            }
        });
    }
    drop(tx);
    rx.iter().collect()
}

pub fn sumas_por_lista(listas: Vec<Vec<u32>>) -> Vec<u64> {
    let (tx, rx) = mpsc::channel();
    let cuantas = listas.len();
    for (i, lista) in listas.into_iter().enumerate() {
        let tx = tx.clone();
        thread::spawn(move || {
            let suma: u64 = lista.iter().map(|&n| u64::from(n)).sum();
            tx.send((i, suma)).unwrap();
        });
    }
    drop(tx);
    let mut sumas = vec![0; cuantas];
    for (i, suma) in rx {
        sumas[i] = suma;
    }
    sumas
}
