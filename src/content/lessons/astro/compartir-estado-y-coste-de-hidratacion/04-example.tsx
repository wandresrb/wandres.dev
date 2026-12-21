import { useStore } from '@nanostores/react';
import { total, agregar } from '../stores/carrito';

export default function Contador() {
  const valor = useStore(total);
  return <button onClick={agregar}>Carrito: {valor}</button>;
}
