fn ultimo(minutos: &[u32]) -> u32 {
    minutos[minutos.len()]
}

fn main() {
    let minutos = [25, 40, 15];
    println!("la última tarea tomó {}", ultimo(&minutos));
}
