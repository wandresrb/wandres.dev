trait Reloj {
    fn ahora(&self) -> u64;
}

fn ha_expirado(reloj: &dyn Reloj, emitido_en: u64, ttl: u64) -> bool {
    reloj.ahora() >= emitido_en + ttl
}

#[cfg(test)]
struct RelojFijo(u64);
#[cfg(test)]
impl Reloj for RelojFijo {
    fn ahora(&self) -> u64 { self.0 }
}

#[test]
fn expira_cuando_pasa_el_ttl() {
    let reloj = RelojFijo(1_000);
    assert!(ha_expirado(&reloj, 900, 50));
}
