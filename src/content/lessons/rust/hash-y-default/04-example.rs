use std::hash::{Hash, Hasher};

struct Punto { x: i32, y: i32 }

impl Hash for Punto {
    fn hash<H: Hasher>(&self, state: &mut H) {
        self.x.hash(state);   // aporto los bytes de x al hasher
        self.y.hash(state);   // ...y los de y; NO calculo el numero final
    }
}
