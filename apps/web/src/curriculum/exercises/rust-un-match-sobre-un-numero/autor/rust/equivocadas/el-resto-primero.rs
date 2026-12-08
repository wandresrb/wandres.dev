// concepto: rust-match-y-bucles
pub fn tarifa(minutos: u32) -> u32 {
    match minutos {
        _ => 12000,
        0..=15 => 0,
        16..=60 => 3000,
        61..=180 => 7000,
    }
}
