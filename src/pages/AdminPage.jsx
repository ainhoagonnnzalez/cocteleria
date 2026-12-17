import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import AdminReservas from "../components/admin/AdminReservas";
import AdminCarta from "../components/admin/AdminCarta";
import "./AdminPage.css";

// Las secciones del panel
const SECCIONES = [
  { id: "reservas", nombre: "Reservas" },
  { id: "carta", nombre: "Carta" },
];

function AdminPage() {
  const { user, logOutUser } = useContext(AuthContext);
  const [seccion, setSeccion] = useState("reservas"); // qué sección se ve

  return (
    <div className="admin-page">
      {/* ===== Cabecera ===== */}
      <header className="admin-header">
        <div>
          <p className="admin-kicker">Panel del equipo</p>
          <h1 className="admin-title">Hola, {user?.name}</h1>
        </div>
        <button className="admin-logout" onClick={logOutUser}>
          Cerrar sesión
        </button>
      </header>

      {/* ===== Secciones ===== */}
      <nav className="admin-secciones">
        {SECCIONES.map((s) => (
          <button
            key={s.id}
            className={seccion === s.id ? "active" : ""}
            onClick={() => setSeccion(s.id)}
          >
            {s.nombre}
          </button>
        ))}
      </nav>

      {/* Solo se pinta la sección elegida */}
      {seccion === "reservas" && <AdminReservas />}
      {seccion === "carta" && <AdminCarta />}
    </div>
  );
}

export default AdminPage;
