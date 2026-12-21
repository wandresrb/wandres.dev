struct Ruidoso(&'static str);

impl Drop for Ruidoso {
    fn drop(&mut self) {
        println!("libero {}", self.0);
    }
}

fn main() {
    let _a = Ruidoso("a");
    let _b = Ruidoso("b");
    let _c = Ruidoso("c");
} // imprime: libero c, libero b, libero a
