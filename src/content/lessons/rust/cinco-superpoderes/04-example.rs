unsafe extern "C" {
    fn abs(entrada: i32) -> i32;
}

let a = unsafe { abs(-5) };      // llamar a la funcion externa
