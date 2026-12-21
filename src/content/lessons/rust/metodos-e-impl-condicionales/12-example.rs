// En la std, conceptualmente:
// impl<T: Display> ToString for T { ... }

let s: String = 42.to_string();        // i32: Display  ⇒  tiene to_string
let t: String = 3.14.to_string();      // f64: Display  ⇒  también
