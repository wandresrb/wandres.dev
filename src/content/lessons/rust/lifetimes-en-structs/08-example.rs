impl<'a> Parser<'a> {
    fn nuevo(input: &'a str) -> Self {
        Parser { input, pos: 0 }
    }

    // Devuelve una porción del input: vive tanto como el struct, es decir 'a.
    fn resto(&self) -> &'a str {
        &self.input[self.pos..]
    }
}
