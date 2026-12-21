fn main() {
    let c = Cuenta { actual: 0, hasta: 3 };
    for n in c {
        println!("vuelta {n}");
    }

    let mut c = Cuenta { actual: 0, hasta: 3 };
    loop {
        match c.next() {
            Some(n) => println!("vuelta {n}"),
            None => break,
        }
    }
}
