fn incrementa(r: &mut i32) { *r += 1; }

fn main() {
    let mut n = 10;
    let r = &mut n;
    incrementa(r);       // REBORROW implícito: se presta `&mut *r`, no se mueve `r`
    incrementa(r);       // `r` sigue usable porque el reborrow anterior ya terminó
    println!("{n}");     // 12
}
