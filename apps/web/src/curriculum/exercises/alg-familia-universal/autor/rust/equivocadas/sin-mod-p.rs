// concepto: hashing-universal
// error: hash-fijo-ante-adversario

pub fn hash(p: u64, m: u64, a: u64, b: u64, x: u64) -> u64 {
    { let _ = p; (a * x + b) % m }
}

pub fn colisiones(p: u64, m: u64, x: u64, y: u64) -> u64 {
    let mut c = 0;
    for a in 1..p {
        for b in 0..p {
            if hash(p, m, a, b, x) == hash(p, m, a, b, y) {
                c += 1;
            }
        }
    }
    c
}

pub fn cota(p: u64, m: u64) -> u64 {
    p * (p - 1) / m
}
