import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

// El "portero": solo deja pasar si hay sesión
function PrivateRoute({ children }) {
  const { isLoggedIn, isLoading } = useContext(AuthContext);

  // Mientras comprobamos el token, no decidimos nada
  if (isLoading) return <p style={{ padding: "160px 32px", textAlign: "center" }}>Cargando…</p>;

  // Sin sesión → al login
  if (!isLoggedIn) return <Navigate to="/login" />;

  // Con sesión → mostramos la página
  return children;
}

export default PrivateRoute;