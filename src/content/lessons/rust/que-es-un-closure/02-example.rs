fn main() {
    let y = 10;
    fn sumar(x: i32) -> i32 { x + y }  // ERROR: `y` no existe para esta fn
}
