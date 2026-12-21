// Elision: ambos '_ colapsan a la region de &self; el resultado no puede vivir mas que el struct.
// fn ventana(&self) -> &str

// Anotando, separas la region del dato prestado de la del propio receptor:
struct Buffer<'d> { datos: &'d str }
impl<'d> Buffer<'d> {
    // La salida vive tanto como los DATOS ('d), no solo tanto como &self:
    fn ventana(&self) -> &'d str { self.datos }
}
