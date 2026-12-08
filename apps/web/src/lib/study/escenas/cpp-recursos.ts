import { Memoria, type Cosa } from "./cpp-maquina";

export class MemoriaRecursos extends Memoria {
  protected marcadas = new Set<string>();

  cosa(nombre: string): Cosa {
    return this.de(nombre);
  }

  construirDesde(destino: string, origen: string, verbo: string) {
    this.empezar();
    const d = this.de(destino);
    d.valor = this.de(origen).valor;
    d.estado = "vivo";
    d.traza = true;
    this.foco = d.id;
    this.salida.push(`${verbo} ${d.valor}`);
    return `${destino} nace de ${origen}.`;
  }

  apuntar(nombre: string, hacia: string | undefined) {
    this.empezar();
    const c = this.de(nombre);
    c.hacia = hacia;
    this.foco = c.id;
  }

  poner(nombre: string, valor: string) {
    this.empezar();
    const c = this.de(nombre);
    c.valor = valor;
    this.foco = c.id;
  }
}
