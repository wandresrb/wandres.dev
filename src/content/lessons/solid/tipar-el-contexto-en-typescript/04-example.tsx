// Sin valor por defecto: el tipo del contexto incluye undefined
const TemaContext = createContext<TemaContextValor>();
//    tipo: Context<TemaContextValor | undefined>

// Con valor por defecto: el tipo NO incluye undefined
const TemaContext2 = createContext<TemaContextValor>(valorPorDefecto);
//    tipo: Context<TemaContextValor>
