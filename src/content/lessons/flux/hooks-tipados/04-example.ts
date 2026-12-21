import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { seleccionarPendientes, cargarTodos } from "./todosSlice";

export function ListaTodos() {
  // el tipo del selector se infiere: Todo array, sin anotar nada
  const pendientes = useAppSelector(seleccionarPendientes);
  const dispatch = useAppDispatch();

  const recargar = async () => {
    // compila porque AppDispatch conserva la sobrecarga del thunk
    const datos = await dispatch(cargarTodos()).unwrap();
    return datos.length;
  };

  return null;
}
