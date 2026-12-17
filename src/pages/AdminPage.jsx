import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function AdminPage() {
  const { user, logOutUser } = useContext(AuthContext);

  return (
    <div style={{ padding: "160px 32px" }}>
      <h1>Hola, {user?.name}</h1>
      <button onClick={logOutUser}>Cerrar sesión</button>
    </div>
  );
}

export default AdminPage;