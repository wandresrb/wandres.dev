unsafe {
    let n: i32 = "hola";   // ERROR de tipos, igual que fuera de unsafe
    let m: u8 = 300;       // ERROR: 300 no cabe en u8, el compilador lo caza
}
