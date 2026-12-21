import { useImmer } from "use-immer";

const [todos, setTodos] = useImmer<Todo[]>([]);
setTodos((draft) => { draft.push({ id: "1", done: false }); });  // "mutas" el draft
