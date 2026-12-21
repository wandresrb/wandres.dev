impl<T> Drop for Guard<'_, T> {
    fn drop(&mut self) {
        // SAFETY: existe este Guard, luego tenemos el lock tomado.
        unsafe { bindings::mutex_unlock(self.mutex.mutex.get()) };
    }
}
