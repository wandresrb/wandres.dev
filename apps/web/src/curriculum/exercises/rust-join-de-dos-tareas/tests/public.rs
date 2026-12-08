use practice::sim::{Bitacora, ejecutar, esperar};
use practice::unir;

async fn tarea(bitacora: &Bitacora, nombre: &str, esperas: &[u32]) -> usize {
    for (i, vueltas) in esperas.iter().enumerate() {
        bitacora.anotar(format!("{nombre}{i}"));
        esperar(*vueltas).await;
    }
    bitacora.anotar(format!("{nombre} fin"));
    esperas.len()
}

mod rust_ejecutor_y_await {
    use super::*;

    #[test]
    fn devuelve_las_dos_salidas() {
        let ((a, b), vueltas) = ejecutar(unir(async { 1 }, async { "dos" }));
        assert_eq!((a, b), (1, "dos"));
        assert_eq!(vueltas, 1);
    }

    #[test]
    fn las_dos_avanzan_en_la_misma_vuelta() {
        let bitacora = Bitacora::new();
        let a = tarea(&bitacora, "a", &[1, 1]);
        let b = tarea(&bitacora, "b", &[1, 1]);
        let (salidas, _) = ejecutar(unir(a, b));
        assert_eq!(salidas, (2, 2));
        assert_eq!(
            bitacora.notas(),
            ["a0", "b0", "a1", "b1", "a fin", "b fin"]
        );
    }

    #[test]
    fn tarda_lo_que_la_mas_larga() {
        let bitacora = Bitacora::new();
        let a = tarea(&bitacora, "a", &[3]);
        let b = tarea(&bitacora, "b", &[1]);
        let (_, vueltas) = ejecutar(unir(a, b));
        assert_eq!(vueltas, 4);
    }

    #[test]
    fn la_que_termino_no_se_vuelve_a_llamar() {
        let bitacora = Bitacora::new();
        let a = tarea(&bitacora, "a", &[1]);
        let b = tarea(&bitacora, "b", &[1, 1, 1]);
        let (salidas, vueltas) = ejecutar(unir(a, b));
        assert_eq!(salidas, (1, 3));
        assert_eq!(vueltas, 4);
        assert_eq!(
            bitacora.notas(),
            ["a0", "b0", "a fin", "b1", "b2", "b fin"]
        );
    }

    #[test]
    fn la_segunda_tambien_puede_terminar_antes() {
        let bitacora = Bitacora::new();
        let a = tarea(&bitacora, "a", &[2, 2]);
        let b = tarea(&bitacora, "b", &[]);
        let (salidas, vueltas) = ejecutar(unir(a, b));
        assert_eq!(salidas, (2, 0));
        assert_eq!(vueltas, 5);
        assert_eq!(bitacora.notas(), ["a0", "b fin", "a1", "a fin"]);
    }
}
