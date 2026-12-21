use std::thread;

struct Trabajo {
    id: u64,
    etiquetas: Vec<String>,
} // Send: u64 y Vec<String> lo son, luego Trabajo tambien

fn lanzar(t: Trabajo) {
    thread::spawn(move || {
        println!("trabajo {} con {} etiquetas", t.id, t.etiquetas.len());
    });
}
