import { createContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

function AuthProviderWrapper({ children }) {
  const [user, setUser] = useState(null); // datos del admin logueado
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // true mientras comprobamos el token

  // Guarda el token en el navegador (sobrevive aunque recargues la página)
  function storeToken(token) {
    localStorage.setItem("midnightToken", token);
  }

  // Pregunta al servidor si el token guardado sigue siendo válido
  async function authenticateUser() {
    const token = localStorage.getItem("midnightToken");

    if (!token) {
      setUser(null);
      setIsLoggedIn(false);
      setIsLoading(false);
      return;
    }

    try {
      // El interceptor ya añade el token a esta petición
      const respuesta = await api.get("/api/auth/verify");
      setUser(respuesta.data);
      setIsLoggedIn(true);
    } catch (err) {
      // Token caducado o falso: lo borramos
      localStorage.removeItem("midnightToken");
      setUser(null);
      setIsLoggedIn(false);
    } finally {
      setIsLoading(false);
    }
  }

  function logOutUser() {
    localStorage.removeItem("midnightToken");
    authenticateUser(); // al no haber token, deja todo a null
  }

  // Al abrir la web, comprobamos si ya había una sesión
  useEffect(() => {
    authenticateUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isLoggedIn, isLoading, storeToken, authenticateUser, logOutUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext, AuthProviderWrapper };