macro_rules! saluda {
    () => {
        println!("Hola desde una macro");
    };
}

fn main() {
    saluda!(); // durante la compilacion, esto se sustituye por el println!
}
