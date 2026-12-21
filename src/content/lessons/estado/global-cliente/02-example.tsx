const TemaContext = createContext<Tema>('claro');

function App() {
  const [tema, setTema] = useState<Tema>('claro'); // la fuente de la verdad
  return (
    <TemaContext.Provider value={tema}>
      <Layout />
    </TemaContext.Provider>
  );
}

// cualquier descendiente, sin drilling:
const tema = useContext(TemaContext);
