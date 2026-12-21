// Metodo de Scope<'scope, 'env>, conceptualmente:
pub fn spawn<F, T>(&'scope self, f: F) -> ScopedJoinHandle<'scope, T>
where
    F: FnOnce() -> T + Send + 'scope,   // 'scope, no 'static
    T: Send + 'scope,
