import type { Accessor } from "solid-js";

const areaTipada: Accessor<number> = createMemo(() => Math.PI * radio() ** 2);
