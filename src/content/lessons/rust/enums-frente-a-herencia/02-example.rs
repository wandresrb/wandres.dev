enum Shape {
    Circle { radius: f64 },
    Rectangle { width: f64, height: f64 },
}

impl Shape {
    fn area(&self) -> f64 { /* ... */ 0.0 }
    fn perimeter(&self) -> f64 { /* ... */ 0.0 }  // anadir esto NO toca las variantes
}
