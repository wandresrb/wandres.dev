import { useNavigate } from "@solidjs/router";

export default function Formulario() {
  const navigate = useNavigate();
  const enviar = async (datos: FormData) => {
    await guardar(datos);
    navigate("/gracias", { replace: true });
  };
  return <form action={enviar}>...</form>;
}
