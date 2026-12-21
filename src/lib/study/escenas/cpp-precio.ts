import { Cinta, type FotoCeldas } from "./cpp-celdas";
import { Grabador, type Pregunta } from "./cpp-traza";

export const COPIA_NS = { puntero: 0.26, unHilo: 3.76, cuatroHilos: 30.09 };
export const COMPILAR_S = { e256: 0.06, e65536: 0.68, e1048576: 12.18 };

const barra = (nombre: string, valor: number) => ({
  nombre,
  valor,
  texto: `${valor} ns`,
});

const pregunta = (
  texto: string,
  opciones: Record<string, string>,
  pista: string,
): Pregunta => ({
  pregunta: texto,
  opciones: Object.entries(opciones).map(([id, t]) => ({ id, texto: t })),
  pista,
});

export function pasosPrecio() {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  g.paso(
    0,
    () => {
      c.barras.push(barra("copiar un puntero", COPIA_NS.puntero));
    },
    "Copiar un puntero crudo cuesta casi nada: son 8 bytes.",
  );
  g.paso(
    1,
    () => {
      c.barras.push(barra("copiar un shared_ptr", COPIA_NS.unHilo));
    },
    "Una copia de `shared_ptr` sube un contador con una operación **atómica**, que ningún otro hilo puede interrumpir a la mitad. Es más lenta que un incremento normal.",
  );
  g.pregunta(2, {
    ...pregunta(
      "Ahora cuatro hilos copian el mismo `shared_ptr`. ¿Qué le pasa a cada copia?",
      { igual: "Cuesta lo mismo", mucho: "Cuesta varias veces más" },
      "Todos escriben en el mismo contador.",
    ),
    acierto:
      "Varias veces más: la línea de caché del contador salta de un núcleo a otro.",
    respuesta: () =>
      COPIA_NS.cuatroHilos > 3 * COPIA_NS.unHilo ? "mucho" : "igual",
  });
  g.paso(
    2,
    () => {
      c.barras.push(barra("cuatro hilos a la vez", COPIA_NS.cuatroHilos));
    },
    "Nanosegundos por copia en esta máquina, con `-O2`. Importa el orden de magnitud.",
  );
  return g.pasos.map((p) => ({
    ...p,
    codigo: [
      "int* c = crudo;",
      "std::shared_ptr<int> c = s;",
      "// cuatro hilos copian s",
    ],
  }));
}

export function pasosCompilar() {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const medir = (nombre: string, valor: number) =>
    c.barras.push({ nombre, valor, texto: `${valor} s` });
  g.paso(
    0,
    () => void medir("256 entradas", COMPILAR_S.e256),
    "Lo que se calcula al compilar se paga en cada compilación. Una tabla de 256 entradas no se nota.",
  );
  g.paso(
    0,
    () => void medir("65.536 entradas", COMPILAR_S.e65536),
    "Clang pide subir `-fconstexpr-steps`: el intérprete tiene un límite de pasos para no quedarse colgado.",
  );
  g.pregunta(0, {
    ...pregunta(
      "Dieciséis veces más entradas. ¿Cuánto tarda?",
      { poco: "Unos pocos segundos", mucho: "Más de diez segundos" },
      "El intérprete es mucho más lento que el código nativo.",
    ),
    acierto: "Más de diez segundos, solo por compilar esa tabla.",
    respuesta: () => (COMPILAR_S.e1048576 > 10 ? "mucho" : "poco"),
  });
  g.paso(
    0,
    () => void medir("1.048.576 entradas", COMPILAR_S.e1048576),
    "Segundos de una corrida de `clang++ -fsyntax-only` en esta máquina, y además inflaría el binario.",
  );
  return g.pasos.map((p) => ({
    ...p,
    codigo: ["constexpr auto TABLA = hacer<N>();"],
  }));
}

export const CAPITULOS_PRECIO = {
  copia: pasosPrecio,
  compilar: pasosCompilar,
};
export type CapituloPrecio = keyof typeof CAPITULOS_PRECIO;
