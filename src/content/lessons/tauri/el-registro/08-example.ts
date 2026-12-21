// Con bindings generados, esto no compila si el comando no está registrado.
import { commands } from './bindings';
const r = await commands.resumirCarpeta('/tmp');
