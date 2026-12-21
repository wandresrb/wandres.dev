fn aplica<F: for<'a> Fn(&'a str) -> &'a str>(_f: F) {}

fn id(s: &str) -> &str { s }        // higher-ranked por construccion: vale para toda region

fn main() {
    aplica(id);                     // robusto: la fn con nombre satisface el for<'a> sin dudas
    // si un closure equivalente fallara la inferencia, anota sus tipos o usa la fn con nombre
}
