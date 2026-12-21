type Estado =
  | { tipo: 'cargando' }
  | { tipo: 'listo'; ficheros: number }
  | { tipo: 'fallo'; code: string; message: string };

// El compilador de TypeScript estrecha el tipo solo:
if (e.tipo === 'listo') {
  console.log(e.ficheros);   // aquí SABE que existe
}
