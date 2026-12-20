use practice::{Veredicto, certifica};

fn nombre(v: Veredicto) -> &'static str {
    match v {
        Veredicto::Optimo => "optimo",
        Veredicto::AsignacionInvalida => "asignacion-invalida",
        Veredicto::DualInvalido => "dual-invalido",
        Veredicto::NoCoincide => "no-coincide",
    }
}

mod programacion_lineal {
    use super::*;

    #[test]
    fn tema_optimo() {
        let costo = vec![vec![4, 1, 3], vec![2, 0, 5], vec![3, 2, 2]];
        let asignacion = [1, 0, 2];
        let u = [1, 0, 0];
        let v = [2, 0, 2];
        assert_eq!(nombre(certifica(&costo, &asignacion, &u, &v)), "optimo");
    }

    #[test]
    fn tarea_repetida() {
        let costo = vec![vec![4, 1, 3], vec![2, 0, 5], vec![3, 2, 2]];
        let asignacion = [1, 1, 2];
        let u = [1, 0, 0];
        let v = [2, 0, 2];
        assert_eq!(nombre(certifica(&costo, &asignacion, &u, &v)), "asignacion-invalida");
    }

    #[test]
    fn dual_roto() {
        let costo = vec![vec![4, 1, 3], vec![2, 0, 5], vec![3, 2, 2]];
        let asignacion = [1, 0, 2];
        let u = [2, 0, 0];
        let v = [2, 0, 2];
        assert_eq!(nombre(certifica(&costo, &asignacion, &u, &v)), "dual-invalido");
    }

    #[test]
    fn otra_asignacion() {
        let costo = vec![vec![4, 1, 3], vec![2, 0, 5], vec![3, 2, 2]];
        let asignacion = [0, 1, 2];
        let u = [1, 0, 0];
        let v = [2, 0, 2];
        assert_eq!(nombre(certifica(&costo, &asignacion, &u, &v)), "no-coincide");
    }

    #[test]
    fn dual_flojo() {
        let costo = vec![vec![4, 1, 3], vec![2, 0, 5], vec![3, 2, 2]];
        let asignacion = [1, 0, 2];
        let u = [0, 0, 0];
        let v = [0, 0, 0];
        assert_eq!(nombre(certifica(&costo, &asignacion, &u, &v)), "no-coincide");
    }

    #[test]
    fn tarea_fuera() {
        let costo = vec![vec![4, 1, 3], vec![2, 0, 5], vec![3, 2, 2]];
        let asignacion = [1, 0, 3];
        let u = [1, 0, 0];
        let v = [2, 0, 2];
        assert_eq!(nombre(certifica(&costo, &asignacion, &u, &v)), "asignacion-invalida");
    }

    #[test]
    fn otro_dual() {
        let costo = vec![vec![4, 1, 3], vec![2, 0, 5], vec![3, 2, 2]];
        let asignacion = [1, 0, 2];
        let u = [1, 0, 1];
        let v = [2, 0, 1];
        assert_eq!(nombre(certifica(&costo, &asignacion, &u, &v)), "optimo");
    }

    #[test]
    fn uno() {
        let costo = vec![vec![7]];
        let asignacion = [0];
        let u = [3];
        let v = [4];
        assert_eq!(nombre(certifica(&costo, &asignacion, &u, &v)), "optimo");
        let costo = vec![vec![7]];
        let asignacion = [0];
        let u = [3];
        let v = [5];
        assert_eq!(nombre(certifica(&costo, &asignacion, &u, &v)), "dual-invalido");
    }
}
