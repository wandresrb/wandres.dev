const [valor, setValor] = useState(0);          // cambia -> re-render
const [estado, dispatch] = useReducer(fn, init); // transiciones nombradas
const idInterval = useRef<number | null>(null);  // muta SIN re-render
