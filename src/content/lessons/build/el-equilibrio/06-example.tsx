// No mostrar el indicador si la carga es casi instantanea
const [mostrar, setMostrar] = useState(false);
useEffect(() => {
  const t = setTimeout(() => setMostrar(true), 200);
  return () => clearTimeout(t);
}, []);
