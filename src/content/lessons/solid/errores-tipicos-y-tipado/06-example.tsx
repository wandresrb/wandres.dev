type Todo = { id: number; texto: string; hecho: boolean };

const [todos, setTodos] = createSignal<Todo[]>([]);        // no es never[]
const [user, setUser] = createSignal<User | null>(null);   // admite ambos
