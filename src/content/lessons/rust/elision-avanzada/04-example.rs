struct Lexer<'s> { fuente: &'s str }

impl<'s> Lexer<'s> {
    // Elision: la salida se ata a &self, no a `otro`. Puede no ser lo que quieres.
    fn primero(&self, _otro: &str) -> &str { &self.fuente[..1] }

    // Si la salida sale de un PARAMETRO, debes anotarlo a mano para romper la regla 3:
    fn de_otro<'o>(&self, otro: &'o str) -> &'o str { &otro[..1] }
}
