function moduloVirtual(saludo: string) {
  const id = 'virtual:mi-integracion';
  const resuelto = '\0' + id;
  return {
    name: 'mi-integracion:virtual',
    resolveId(spec: string) {
      if (spec === id) return resuelto;
    },
    load(spec: string) {
      if (spec === resuelto) return `export const saludo = ${JSON.stringify(saludo)};`;
    },
  };
}
