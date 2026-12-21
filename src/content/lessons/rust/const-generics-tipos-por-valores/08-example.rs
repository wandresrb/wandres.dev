struct Matriz<const R: usize, const C: usize> {
    datos: [[f64; C]; R],
}

impl<const R: usize, const K: usize> Matriz<R, K> {
    // R por K multiplicada por K por C da R por C: las dimensiones cuadran en el tipo
    fn por<const C: usize>(&self, otra: &Matriz<K, C>) -> Matriz<R, C> {
        let mut datos = [[0.0; C]; R];
        for i in 0..R {
            for j in 0..C {
                for k in 0..K {
                    datos[i][j] += self.datos[i][k] * otra.datos[k][j];
                }
            }
        }
        Matriz { datos }
    }
}
