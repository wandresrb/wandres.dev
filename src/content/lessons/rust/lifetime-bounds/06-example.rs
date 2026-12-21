fn necesita_corto<'b>(_r: &'b str) {}

fn demo<'a>(largo: &'a str) {
    necesita_corto(largo);   // OK: &'a str se coacciona a &'b str mas corto (covariante)
}
