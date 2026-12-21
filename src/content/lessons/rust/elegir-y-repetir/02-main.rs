fn boleta(edad: u8) -> u32 {
    if edad <= 3 {
        0
    } else if edad <= 11 {
        8000
    } else if edad <= 64 {
        15000
    } else {
        9000
    }
}
