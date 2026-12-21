import { createRoot, createMemo } from "solid-js";

// Un memo global necesita una raiz que lo posea:
const dobleGlobal = createRoot(() => createMemo(() => count() * 2));
