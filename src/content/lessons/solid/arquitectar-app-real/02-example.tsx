// escalar y efimero -> signal
const [menuAbierto, setMenuAbierto] = createSignal(false);

// arbol anidado que se muta por partes -> store (reactividad fina por hoja)
const [carrito, setCarrito] = createStore({ items: [], total: 0 });
setCarrito("items", (i) => [...i, nuevo]); // solo re-notifica lo que toca

// necesario en ramas lejanas -> context que envuelve un signal o un store
const TemaCtx = createContext<Accessor<string>>();
const usarTema = () => useContext(TemaCtx)!; // sin prop drilling, reactividad intacta
