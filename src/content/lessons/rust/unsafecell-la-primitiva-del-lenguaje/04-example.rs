// Esencia (simplificada) de las abstracciones del nivel:
pub struct Cell<T>    { value: UnsafeCell<T> }              // disciplina: no prestar refs
pub struct RefCell<T> { borrow: Cell<isize>, value: UnsafeCell<T> }  // disciplina: contar
// Mutex<T>, RwLock<T>, AtomicUsize... todos: un UnsafeCell + un mecanismo de exclusion
