const f = () => n() * 2;                    // recomputa en cada lectura
const m = createMemo(() => n() * 2);        // recomputa por cambio, y cachea
const [s, setS] = createSignal(n() * 2);    // NO se actualiza solo
