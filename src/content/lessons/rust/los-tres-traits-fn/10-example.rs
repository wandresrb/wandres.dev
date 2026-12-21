// La llamo una sola vez: pido FnOnce, acepto cualquier closure.
fn una_vez<F: FnOnce() -> String>(f: F) -> String { f() }

// La llamo repetidamente y toleran mutacion: pido FnMut.
fn repite<F: FnMut()>(mut f: F) { f(); f(); f(); }

// Necesito llamarla desde &self, quiza en paralelo: pido Fn.
fn comparte<F: Fn(i32) -> i32>(f: &F) -> i32 { f(1) + f(2) }
