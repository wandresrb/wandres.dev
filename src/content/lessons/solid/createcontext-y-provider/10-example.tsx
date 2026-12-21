// ESTO NO ES REACTIVO: al cambiar el signal, los consumidores no ven el cambio
const [tema, setTema] = createSignal("claro");
<TemaContext.Provider value={tema()}>...</TemaContext.Provider>;
//                            ^ se lee una vez y se congela ese string

// ESTO SI ES REACTIVO: provees el accesor, no su lectura
<TemaContext.Provider value={tema}>...</TemaContext.Provider>;
//                            ^ el consumidor llama a tema() y se suscribe el
