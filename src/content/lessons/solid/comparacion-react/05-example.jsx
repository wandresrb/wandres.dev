// React: hay que declarar dependencias, y las closures pueden quedar obsoletas
function Timer() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCount((c) => c + 1), 1000);
    return () => clearInterval(id);
  }, []); // si aqui leyeras count directo, se congelaria en 0
  return <p>{count}</p>;
}
