// hook por entorno; sustituye a handleHotUpdate
export default function miPlugin() {
  return {
    name: "mi-plugin",
    hotUpdate({ modules, timestamp, server }) {
      // this.environment identifica el entorno actual: client, ssr o edge
      // devuelve una lista filtrada de modulos, o [] para no actualizar nada
      return modules;
    },
  };
}
