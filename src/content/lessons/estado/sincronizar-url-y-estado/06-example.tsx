function Buscador({ q }: { q: string }) {   // q viene derivado de la URL
  const [borrador, setBorrador] = useState(q);   // buffer efimero, no autoritativo
  const debounced = useDebounce(borrador, 300);

  useEffect(() => {
    // el buffer se PROMUEVE a la URL; la URL no reescribe el buffer
    const p = new URLSearchParams(location.search);
    debounced ? p.set('q', debounced) : p.delete('q');
    history.replaceState(null, '', `?${p}`);
  }, [debounced]);
}
