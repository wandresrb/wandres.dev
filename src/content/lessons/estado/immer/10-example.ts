import { createDraft, finishDraft } from "immer";

const draft = createDraft(base);   // borrador de vida larga
draft.count = await calcular();    // puedes mutarlo entre awaits
const listo = finishDraft(draft);  // lo cierras y obtienes el inmutable
