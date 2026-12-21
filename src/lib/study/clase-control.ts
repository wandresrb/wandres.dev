export interface EstadoEscena {
  i: number;
  total: number;
  sonando: boolean;
  bloqueada: boolean;
  etiqueta?: string;
}

export interface ControlEscena {
  siguiente(): boolean;
  anterior(): boolean;
  alternar?: () => void;
  pausar?: () => void;
  estado(): EstadoEscena;
}

export const EVENTO_ESCENA = "clase:escena";

const controles = new Map<string, ControlEscena>();

export const avisar = () => document.dispatchEvent(new Event(EVENTO_ESCENA));

export const controlDe = (paso: string | undefined) =>
  paso === undefined ? undefined : controles.get(paso);

export function registrar(paso: string, control: ControlEscena) {
  controles.set(paso, control);
  avisar();
  return () => {
    controles.delete(paso);
    avisar();
  };
}
