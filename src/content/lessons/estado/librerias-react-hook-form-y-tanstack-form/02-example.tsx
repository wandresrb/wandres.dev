import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

function Registro() {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(esquemaRegistro), // el esquema de la leccion 3
  });
  const onSubmit = (datos) => guardar(datos);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("email")} />
      {formState.errors.email && <span>{formState.errors.email.message}</span>}
      <button disabled={formState.isSubmitting}>Enviar</button>
    </form>
  );
}
