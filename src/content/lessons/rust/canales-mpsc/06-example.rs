use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx_res, rx_res) = mpsc::channel();

    for id in 0..4 {
        let tx_res = tx_res.clone();
        thread::spawn(move || {
            let calculo = id * id;                 // trabajo del obrero
            tx_res.send((id, calculo)).unwrap();   // cede su resultado al canal
        });
    }
    drop(tx_res);                                  // soltamos el emisor sobrante

    let mut total = 0;
    for (id, r) in rx_res {                        // recolecta hasta que se cierra
        println!("obrero {id} devolvio {r}");
        total += r;
    }
    println!("suma = {total}");
}
