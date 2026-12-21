pub fn paginas(total: usize, por_pagina: usize) -> usize {
    total.div_ceil(por_pagina)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn la_ultima_pagina_incompleta_cuenta() {
        assert_eq!(paginas(10, 3), 4);
    }

    #[test]
    fn un_multiplo_exacto_no_suma_otra() {
        assert_eq!(paginas(10, 5), 2);
    }

    #[test]
    fn sin_resultados_no_hay_paginas() {
        assert_eq!(paginas(0, 5), 0);
    }

    #[test]
    fn el_total_mas_grande() {
        assert_eq!(paginas(usize::MAX, 2), usize::MAX / 2 + 1);
    }
}
