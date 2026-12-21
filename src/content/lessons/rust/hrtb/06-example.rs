// HRTB explicito sobre un trait propio con lifetime: "para todo 'a, T sabe analizar &'a str".
trait Analiza<'a> { fn parse(&self, s: &'a str) -> usize; }

fn usar<T>(t: T) where T: for<'a> Analiza<'a> {
    // t vale para regiones distintas dentro de este cuerpo, no para una fija de fuera.
    let _ = t.parse("uno");
    let _ = t.parse("dos");
}
