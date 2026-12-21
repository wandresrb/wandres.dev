export function cargaProgresiva({ centinela, cargar, margen = '600px' }) {
  let cargando = false;
  let agotado = false;

  const observador = new IntersectionObserver(
    async ([entrada]) => {
      if (!entrada.isIntersecting || cargando || agotado) return;
      cargando = true;
      try {
        const { hayMas } = await cargar();
        if (!hayMas) {
          agotado = true;
          observador.disconnect();
        }
      } catch (error) {
        // Sin esto, un fallo de red deja la lista muerta para siempre:
        // el centinela sigue intersecando pero cargando quedo en true.
        console.error(error);
      } finally {
        cargando = false;
      }
    },
    { rootMargin: margen }
  );

  observador.observe(centinela);
  return () => observador.disconnect();
}
