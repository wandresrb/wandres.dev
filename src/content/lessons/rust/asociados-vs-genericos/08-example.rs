pub trait Add<Rhs = Self> {
    type Output;                          // salida: determinada por el par
    fn add(self, rhs: Rhs) -> Self::Output;
}
