use practice::suite;
use std::panic;

fn atrapa(recortar: fn(&str, usize) -> String) -> bool {
    panic::catch_unwind(|| suite(recortar)).is_err()
}

fn correcta(texto: &str, max: usize) -> String {
    if texto.chars().count() <= max {
        return texto.to_string();
    }
    if max == 0 {
        return String::new();
    }
    let mut corto: String = texto.chars().take(max - 1).collect();
    corto.push('…');
    corto
}

fn siempre_pone_puntos(texto: &str, max: usize) -> String {
    if max == 0 {
        return String::new();
    }
    let mut corto: String = texto.chars().take(max - 1).collect();
    corto.push('…');
    corto
}

fn se_pasa_por_uno(texto: &str, max: usize) -> String {
    if texto.chars().count() <= max {
        return texto.to_string();
    }
    let mut corto: String = texto.chars().take(max).collect();
    corto.push('…');
    corto
}

fn recorta_justo_en_el_borde(texto: &str, max: usize) -> String {
    if texto.chars().count() < max {
        return texto.to_string();
    }
    if max == 0 {
        return String::new();
    }
    let mut corto: String = texto.chars().take(max - 1).collect();
    corto.push('…');
    corto
}

fn mide_en_bytes(texto: &str, max: usize) -> String {
    if texto.len() <= max {
        return texto.to_string();
    }
    if max == 0 {
        return String::new();
    }
    let mut corto: String = texto.chars().take(max - 1).collect();
    corto.push('…');
    corto
}

fn corta_en_bytes(texto: &str, max: usize) -> String {
    if texto.chars().count() <= max {
        return texto.to_string();
    }
    if max == 0 {
        return String::new();
    }
    format!("{}…", &texto[..max - 1])
}

fn olvida_el_cero(texto: &str, max: usize) -> String {
    if texto.chars().count() <= max {
        return texto.to_string();
    }
    let mut corto: String = texto.chars().take(max - 1).collect();
    corto.push('…');
    corto
}

mod rust_tests {
    use super::*;

    #[test]
    fn la_correcta_pasa_tu_suite() {
        suite(correcta);
    }

    #[test]
    fn atrapa_la_que_siempre_pone_puntos() {
        assert!(atrapa(siempre_pone_puntos), "tu suite no atrapa a siempre_pone_puntos");
    }

    #[test]
    fn atrapa_la_que_se_pasa_por_uno() {
        assert!(atrapa(se_pasa_por_uno), "tu suite no atrapa a se_pasa_por_uno");
    }

    #[test]
    fn atrapa_la_que_recorta_justo_en_el_borde() {
        assert!(
            atrapa(recorta_justo_en_el_borde),
            "tu suite no atrapa a recorta_justo_en_el_borde"
        );
    }

    #[test]
    fn atrapa_la_que_mide_en_bytes() {
        assert!(atrapa(mide_en_bytes), "tu suite no atrapa a mide_en_bytes");
    }

    #[test]
    fn atrapa_la_que_corta_en_bytes() {
        assert!(atrapa(corta_en_bytes), "tu suite no atrapa a corta_en_bytes");
    }

    #[test]
    fn atrapa_la_que_olvida_el_cero() {
        assert!(atrapa(olvida_el_cero), "tu suite no atrapa a olvida_el_cero");
    }
}
