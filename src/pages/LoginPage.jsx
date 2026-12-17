import { useContext, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";
import "./LoginPage.css";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const { isLoggedIn, storeToken, authenticateUser } = useContext(AuthContext);
  const navigate = useNavigate();

  // Si ya hay sesión, no tiene sentido ver el login
  if (isLoggedIn) return <Navigate to="/admin" />;

  async function handleSubmit(e) {
    e.preventDefault();
    setEnviando(true);
    setError(null);

    try {
      const respuesta = await api.post("/api/auth/login", { email, password });
      storeToken(respuesta.data.authToken); // 1. guardamos el token
      await authenticateUser(); // 2. actualizamos el contexto
      navigate("/admin"); // 3. al panel
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "No hemos podido iniciar sesión.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-box" onSubmit={handleSubmit}>
        <p className="login-kicker">Acceso equipo</p>
        <h1 className="login-title">Panel</h1>

        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error && <p className="login-error">{error}</p>}

        <button type="submit" disabled={enviando}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}

export default LoginPage;