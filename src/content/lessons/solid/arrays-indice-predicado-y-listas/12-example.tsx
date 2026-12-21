import { createMemo } from "solid-js";

const pendientes = createMemo(() => estado.tareas.filter((t) => !t.hecha).length);
