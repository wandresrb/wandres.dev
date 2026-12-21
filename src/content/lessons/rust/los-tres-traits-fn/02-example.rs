// Firmas conceptuales de la biblioteca estandar:
trait FnOnce<Args> {
    type Output;
    fn call_once(self, args: Args) -> Self::Output;      // consume el closure
}
trait FnMut<Args>: FnOnce<Args> {
    fn call_mut(&mut self, args: Args) -> Self::Output;  // presta mutable
}
trait Fn<Args>: FnMut<Args> {
    fn call(&self, args: Args) -> Self::Output;          // presta compartido
}
