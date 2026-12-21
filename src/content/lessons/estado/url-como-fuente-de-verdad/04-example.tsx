function Buscador() {
  const [borrador, setBorrador] = useState('');   // efimero: no navegable
  const debounced = useDebounce(borrador, 300);

  useEffect(() => {
    // se PROMUEVE a la URL solo el valor estabilizado, ya navegable
    const p = new URLSearchParams(location.search);
    debounced ? p.set('q', debounced) : p.delete('q');
    history.replaceState(null, '', `?${p}`);       // replace: no ensucia el historial
  }, [debounced]);
}
