// Conceptualmente, en la biblioteca estandar:
unsafe impl<T: Sync + ?Sized> Send for &T {}
