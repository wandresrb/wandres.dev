const hoy = new Date().toISOString().slice(0, 10);
for (const e of excepciones) {
  if (e.caduca < hoy) {
    console.error(
      `Excepcion caducada para ${e.clave} desde ${e.caduca}. ` +
      `Responsable: ${e.responsable}. Incidencia: ${e.incidencia}. ` +
      `Renuevala con una fecha nueva o quita la excepcion.`
    );
    process.exit(1);
  }
}
