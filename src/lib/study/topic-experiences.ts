import {
  replayOwnership,
  replayModal,
  ownershipOperations,
  modalOperations,
} from "@lib/contract/study-simulations";
interface TopicExperience {
  narrative: string[];
  reflection: string;
  operations: readonly string[];
  describe: (operations: readonly string[]) => string[];
}
const experiences: Record<string, TopicExperience> = {
  "rust/topics/ownership": {
    reflection:
      "¿Qué debería ocurrir con s cuando su valor pasa a t? Escribe tu predicción; no se califica.",
    narrative: [
      "s posee el String; hay un único buffer y un único dueño.",
      "La observación toma &s; s continúa siendo el dueño.",
      "Termina el último uso del préstamo: ya no impide mover s.",
      "let t = s mueve el valor: t es dueño y s deja de poder usarse.",
      "Al salir t de ámbito se ejecuta drop una vez y se libera su buffer.",
    ],
    operations: ownershipOperations,
    describe: (operations) => {
      const s = replayOwnership(operations);
      return [
        `Dueño: ${s.owner ?? "ninguno"}`,
        `Préstamo: ${s.borrowed ? "activo" : "inactivo"}`,
        `Buffer: ${s.alive ? "vivo" : "liberado"}`,
        `s: ${s.moved ? "movido, no utilizable" : "disponible"}`,
        ...(s.error ? [s.error] : []),
      ];
    },
  },
  "neovim/topics/modelo-modal": {
    reflection:
      "Si pulsas w, ¿se escribe una letra o se mueve el cursor? ¿Qué información falta para decidir?",
    narrative: [
      "Normal: el buffer contiene uno dos y el cursor está sobre u (columna 1).",
      "w avanza hasta d, al comienzo de dos (columna 5), sin cambiar el buffer.",
      "i entra en Insertar antes de d. El buffer todavía no cambia.",
      "X inserta un carácter: el buffer es uno Xdos y el punto de inserción queda tras X.",
      "Esc vuelve a Normal y coloca el cursor sobre X (columna 5).",
    ],
    operations: modalOperations,
    describe: (operations) => {
      const s = replayModal(operations);
      return [
        `Modo: ${s.mode}`,
        `Buffer: ${s.buffer}`,
        `Columna: ${s.cursor + 1}`,
        s.mode === "Normal"
          ? `Carácter bajo el cursor: ${s.buffer[s.cursor]}`
          : "Cursor: punto de inserción",
        ...(s.error ? [s.error] : []),
      ];
    },
  },
};
export const topicExperience = (id: string): TopicExperience | undefined =>
  experiences[id];
