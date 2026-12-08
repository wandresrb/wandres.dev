pub fn tarifa(minutos: u32) -> u32 {
    match minutos {
        0..=15 => 0,
        16..=60 => 3000,
        61..=180 => 7000,
        _ => 12000,
    }
}
