#[derive(Copy, Clone, Debug)]
struct Color { r: u8, g: u8, b: u8 }

fn main() {
    let negro = Color { r: 0, g: 0, b: 0 };
    let otro = negro;             // copia: `negro` sigue usable
    println!("{negro:?} y {otro:?}");
}
