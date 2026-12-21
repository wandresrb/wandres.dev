import { produce, current, original } from "immer";

produce(base, (draft) => {
  draft.count += 1;
  console.log(current(draft));   // snapshot inmutable del draft AHORA
  console.log(original(draft));  // el estado base ANTES de tus cambios
});
