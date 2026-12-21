const [sucio, setSucio] = createSignal(false);

const track = createReaction(() => setSucio(true));
track(() => campos()); // a la primera tecla, sucio pasa a true y deja de escuchar
