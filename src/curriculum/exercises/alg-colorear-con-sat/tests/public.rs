use practice::{a_cnf, decodifica, verifica};

// Un solucionador SAT pequeño: vuelta atrás con propagación de cláusulas unitarias.
// No hay que leerlo: los tests lo usan para comprobar tu reducción.

/// Valores que cumplen todas las cláusulas, indexados por variable, o `None`.
fn resuelve(clausulas: &[Vec<i32>], vars: usize) -> Option<Vec<bool>> {
    let mut valor = vec![0i8; vars + 1];
    if busca(clausulas, &mut valor) {
        Some(valor.iter().map(|&x| x > 0).collect())
    } else {
        None
    }
}

fn busca(clausulas: &[Vec<i32>], valor: &mut Vec<i8>) -> bool {
    let antes = valor.clone();
    loop {
        let mut cambio = false;
        for c in clausulas {
            let mut libre = None;
            let mut libres = 0;
            let mut cumplida = false;
            for &l in c {
                let x = valor[l.unsigned_abs() as usize];
                if x == 0 {
                    libre = Some(l);
                    libres += 1;
                } else if (x > 0) == (l > 0) {
                    cumplida = true;
                    break;
                }
            }
            if cumplida {
                continue;
            }
            if libres == 0 {
                *valor = antes;
                return false;
            }
            if libres == 1 {
                let l = libre.unwrap();
                valor[l.unsigned_abs() as usize] = if l > 0 { 1 } else { -1 };
                cambio = true;
            }
        }
        if !cambio {
            break;
        }
    }
    let Some(x) = (1..valor.len()).find(|&x| valor[x] == 0) else {
        return true;
    };
    for v in [1, -1] {
        valor[x] = v;
        if busca(clausulas, valor) {
            return true;
        }
        valor[x] = 0;
    }
    *valor = antes;
    false
}

/// El número de variables y de cláusulas de la fórmula que arma tu `a_cnf`.
fn tamano(n: usize, aristas: &[(usize, usize)], k: usize) -> (u32, usize) {
    let f = a_cnf(n, aristas, k);
    let variables = f.iter().flatten().map(|l| l.unsigned_abs()).max().unwrap_or(0);
    (variables, f.len())
}

/// Corre tu `a_cnf`, el solucionador y tu `decodifica`, y comprueba los colores por su cuenta:
/// `"si"` si son válidos, `"no"` si no hay coloración y `"mala"` si el solucionador dio
/// valores que no se traducen en una coloración válida.
fn colorea(n: usize, aristas: &[(usize, usize)], k: usize) -> &'static str {
    let f = a_cnf(n, aristas, k);
    let variables = f.iter().flatten().map(|l| l.unsigned_abs()).max().unwrap_or(0);
    match resuelve(&f, variables as usize) {
        None => "no",
        Some(mut modelo) => {
            modelo.resize(n * k + 1, false);
            let c = decodifica(&modelo, n, k);
            let bien = c.len() == n && c.iter().all(|&x| x < k) && aristas.iter().all(|&(a, b)| c[a] != c[b]);
            if bien { "si" } else { "mala" }
        }
    }
}

mod reduccion {
    use super::*;

    #[test]
    fn tamano_triangulo() {
        assert_eq!(tamano(3, &[(0, 1), (1, 2), (0, 2)], 2), (6, 12));
        assert_eq!(tamano(3, &[(0, 1), (1, 2), (0, 2)], 3), (9, 21));
    }

    #[test]
    fn tamano_sin_aristas() {
        assert_eq!(tamano(2, &[], 1), (2, 2));
        assert_eq!(tamano(2, &[(0, 1)], 1), (2, 3));
    }

    #[test]
    fn triangulo() {
        assert_eq!(colorea(3, &[(0, 1), (1, 2), (0, 2)], 2), "no");
        assert_eq!(colorea(3, &[(0, 1), (1, 2), (0, 2)], 3), "si");
    }

    #[test]
    fn ciclo_par_e_impar() {
        assert_eq!(colorea(4, &[(0, 1), (1, 2), (2, 3), (3, 0)], 2), "si");
        assert_eq!(colorea(5, &[(0, 1), (1, 2), (2, 3), (3, 4), (4, 0)], 2), "no");
    }

    #[test]
    fn completo_de_cuatro() {
        assert_eq!(colorea(4, &[(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)], 3), "no");
        assert_eq!(colorea(4, &[(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)], 4), "si");
    }
}

mod np_completitud {
    use super::*;

    #[test]
    fn certificado_bueno() {
        assert_eq!(verifica(3, &[(0, 1), (1, 2), (0, 2)], 3, &[0, 1, 2]), true);
    }

    #[test]
    fn certificado_con_choque() {
        assert_eq!(verifica(3, &[(0, 1), (1, 2), (0, 2)], 3, &[0, 1, 0]), false);
    }

    #[test]
    fn color_fuera_de_rango() {
        assert_eq!(verifica(3, &[(0, 1), (1, 2), (0, 2)], 3, &[0, 1, 3]), false);
    }
}
