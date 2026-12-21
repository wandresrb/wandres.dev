impl Lista {
    fn agregar(&mut self, s: String) { self.0.push(s); }  // delega en Vec::push
    fn cuantos(&self) -> usize { self.0.len() }            // delega en Vec::len
}
