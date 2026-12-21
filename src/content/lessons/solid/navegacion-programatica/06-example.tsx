// Guardar la ruta de origen para volver tras el login
import { useNavigate, useLocation } from "@solidjs/router";

function useIrALogin() {
  const navigate = useNavigate();
  const location = useLocation();
  return () => navigate("/login", { state: { volverA: location.pathname } });
}
