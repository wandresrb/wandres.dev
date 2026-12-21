struct Arbol { nodos: Vec<Nodo> }
struct Nodo { valor: i32, hijo: Option<usize> }   // indice, no referencia: nunca cuelga

impl Arbol {
    fn valor_del_hijo(&self, i: usize) -> Option<i32> {
        self.nodos[i].hijo.map(|h| self.nodos[h].valor)
    }
}
