// concepto: rust-match-y-bucles
pub fn tarifa(minutos: u32) -> u32 {
    match minutos {
        0..15 => 0,
        15..60 => 3000,
        60..180 => 7000,
        _ => 12000,
    }
}
