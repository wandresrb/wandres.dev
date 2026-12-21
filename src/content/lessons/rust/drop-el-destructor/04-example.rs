struct Ruidoso(&'static str);

impl Drop for Ruidoso {
    fn drop(&mut self) { println!("cae {}", self.0); }
}

fn main() {
    let _a = Ruidoso("a");
    let _b = Ruidoso("b");
} // imprime: cae b, cae a
