import { useEffect, useState } from "react";
import api from "../../services/api";

// Fecha → "2026-12-19"
function aTexto(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// "2026-12-19" → "sábado, 19 de diciembre de 2026"
function fechaBonita(texto) {
  return new Date(`${texto}T00:00`).toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// La fecha que viene de MongoDB ("2026-12-19T00:00:00.000Z") → "sáb, 19 dic"
function fechaCorta(fechaMongo) {
  return new Date(fechaMongo).toLocaleDateString("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC", // el servidor la guarda en UTC: así no se nos cambia de día
  });
}

function AdminReservas() {
  const [vista, setVista] = useState("dia"); // "dia" o "pendientes"

  // Vista "por día"
  const [date, setDate] = useState(aTexto(new Date()));
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Vista "pendientes" (todas, de hoy en adelante)
  const [pendientes, setPendientes] = useState([]);

  const [error, setError] = useState(null);

  // 1. Reservas del día elegido
  useEffect(() => {
    async function cargarReservas() {
      setCargando(true);
      setError(null);
      try {
        const respuesta = await api.get("/api/reservations", { params: { date } });
        setReservas(respuesta.data);
      } catch (err) {
        console.error(err);
        setError("No hemos podido cargar las reservas.");
      } finally {
        setCargando(false);
      }
    }

    cargarReservas();
  }, [date]);

  // 2. Todas las pendientes de hoy en adelante (una vez, al abrir el panel)
  useEffect(() => {
    async function cargarPendientes() {
      try {
        const respuesta = await api.get("/api/reservations"); // sin fecha = todas
        const hoy = aTexto(new Date());
        const soloPendientes = respuesta.data.filter(
          // "2026-12-19T00:00:00.000Z".slice(0, 10) → "2026-12-19"
          (r) => r.status === "pendiente" && r.date.slice(0, 10) >= hoy
        );
        setPendientes(soloPendientes);
      } catch (err) {
        console.error(err);
        setError("No hemos podido cargar las pendientes.");
      }
    }

    cargarPendientes();
  }, []);

  // 3. Moverse de día
  function cambiarDia(cantidad) {
    const nueva = new Date(`${date}T00:00`);
    nueva.setDate(nueva.getDate() + cantidad);
    setDate(aTexto(nueva));
  }

  // 4. Ir al día de una reserva (desde la vista de pendientes)
  function irAlDia(reserva) {
    setDate(reserva.date.slice(0, 10));
    setVista("dia");
  }

  // 5. Confirmar o cancelar: actualizamos las DOS listas
  async function cambiarEstado(id, status) {
    try {
      const respuesta = await api.patch(`/api/reservations/${id}/status`, { status });
      setReservas(reservas.map((r) => (r._id === id ? respuesta.data : r)));
      // Ya no está pendiente → la quitamos de la lista de pendientes
      setPendientes(pendientes.filter((r) => r._id !== id));
    } catch (err) {
      console.error(err);
      setError("No hemos podido cambiar el estado.");
    }
  }

  // 6. Borrar: también de las dos listas
  async function borrar(reserva) {
    const seguro = window.confirm(`¿Borrar la reserva de ${reserva.name}? No se puede deshacer.`);
    if (!seguro) return;

    try {
      await api.delete(`/api/reservations/${reserva._id}`);
      setReservas(reservas.filter((r) => r._id !== reserva._id));
      setPendientes(pendientes.filter((r) => r._id !== reserva._id));
    } catch (err) {
      console.error(err);
      setError("No hemos podido borrar la reserva.");
    }
  }

  // 7. Resumen del día
  const activas = reservas.filter((r) => r.status !== "cancelada");
  const personas = activas.reduce((total, r) => total + r.guests, 0);
  const pendientesDelDia = reservas.filter((r) => r.status === "pendiente").length;

  // 8. Una fila de reserva. La usan las dos vistas;
  //    en "pendientes" mostramos también la fecha.
  function pintarReserva(reserva, conFecha) {
    return (
      <li key={reserva._id} className={`admin-reserva ${reserva.status}`}>
        <div>
          {conFecha && (
            <button className="admin-fecha-corta" onClick={() => irAlDia(reserva)}>
              {fechaCorta(reserva.date)}
            </button>
          )}
          <p className="admin-hora">{reserva.time}</p>
        </div>

        <div className="admin-cliente">
          <p className="admin-nombre">
            {reserva.name} <span>· {reserva.guests} pers.</span>
          </p>
          <p className="admin-contacto">
            {reserva.phone} · {reserva.email}
          </p>
          {reserva.notes && <p className="admin-notas">“{reserva.notes}”</p>}
        </div>

        <span className={`admin-estado ${reserva.status}`}>{reserva.status}</span>

        <div className="admin-acciones">
          {reserva.status !== "confirmada" && (
            <button onClick={() => cambiarEstado(reserva._id, "confirmada")}>Confirmar</button>
          )}
          {reserva.status !== "cancelada" && (
            <button onClick={() => cambiarEstado(reserva._id, "cancelada")}>Cancelar</button>
          )}
          <button className="admin-borrar" onClick={() => borrar(reserva)}>
            Borrar
          </button>
        </div>
      </li>
    );
  }

  return (
    <section>
      {/* ===== Pestañas ===== */}
      <nav className="admin-tabs">
        <button className={vista === "dia" ? "active" : ""} onClick={() => setVista("dia")}>
          Por día
        </button>
        <button
          className={vista === "pendientes" ? "active" : ""}
          onClick={() => setVista("pendientes")}
        >
          Pendientes
          {pendientes.length > 0 && <span className="admin-badge">{pendientes.length}</span>}
        </button>
      </nav>

      {error && <p className="admin-error">{error}</p>}

      {/* ===== VISTA: POR DÍA ===== */}
      {vista === "dia" && (
        <>
          <div className="admin-dia">
            <button onClick={() => cambiarDia(-1)}>←</button>
            <p className="admin-fecha">{fechaBonita(date)}</p>
            <button onClick={() => cambiarDia(1)}>→</button>
            <button className="admin-hoy" onClick={() => setDate(aTexto(new Date()))}>
              Hoy
            </button>
          </div>

          <div className="admin-resumen">
            <div>
              <span>{activas.length}</span>
              <p>Reservas</p>
            </div>
            <div>
              <span>{personas}</span>
              <p>Personas</p>
            </div>
            <div>
              <span>{pendientesDelDia}</span>
              <p>Pendientes hoy</p>
            </div>
          </div>

          {cargando ? (
            <p className="admin-message">Cargando reservas…</p>
          ) : reservas.length === 0 ? (
            <p className="admin-message">No hay reservas este día.</p>
          ) : (
            <ul className="admin-lista">{reservas.map((r) => pintarReserva(r, false))}</ul>
          )}
        </>
      )}

      {/* ===== VISTA: PENDIENTES ===== */}
      {vista === "pendientes" &&
        (pendientes.length === 0 ? (
          <p className="admin-message">No hay reservas pendientes. Todo al día ✦</p>
        ) : (
          <ul className="admin-lista">{pendientes.map((r) => pintarReserva(r, true))}</ul>
        ))}
    </section>
  );
}

export default AdminReservas;