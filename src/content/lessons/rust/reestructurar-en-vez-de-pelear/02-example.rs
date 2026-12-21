struct Jugador {
    vida: i32,
    mana: i32,
}

fn main() {
    let mut j = Jugador { vida: 100, mana: 50 };
    let v = &mut j.vida;   // préstamo mutable del campo `vida`
    let m = &mut j.mana;   // préstamo mutable del campo `mana`: OK, son disjuntos
    *v -= 10;
    *m += 5;
    println!("{} {}", j.vida, j.mana);
}
