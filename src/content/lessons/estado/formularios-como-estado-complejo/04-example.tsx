// El enfoque ingenuo: un useState por dato... y por cada metadato
const [email, setEmail] = useState("");
const [emailError, setEmailError] = useState<string | null>(null); // DERIVADO guardado como fuente
const [emailTouched, setEmailTouched] = useState(false);
const [emailDirty, setEmailDirty] = useState(false);               // DERIVADO guardado como fuente
// ...multiplica esto por cada campo, y suma isSubmitting, submitError, submitCount
