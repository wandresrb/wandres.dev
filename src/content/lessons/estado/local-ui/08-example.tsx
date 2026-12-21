// ANTI-PATRON: estado derivado duplicado, hay que recordar actualizar el total
const [items, setItems] = useState<Item[]>([]);
const [total, setTotal] = useState(0);

// CORRECTO: derivar en el render, sin estado extra ni sincronizacion
const [items, setItems] = useState<Item[]>([]);
const total = items.length; // siempre consistente por construccion
