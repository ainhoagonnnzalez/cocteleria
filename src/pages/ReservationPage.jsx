import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import api from "../services/api";
import Calendario from "../components/Calendario";
import "./ReservationPage.css";

gsap.registerPlugin(useGSAP);

const DATOS_VACIOS = { name: "", email: "", phone: "", notes: "" };

// "2026-12-19" → "sábado, 19 de diciembre"
function fechaBonita(texto) {
  return new Date(`${texto}T00:00`).toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function ReservationPage() {
  // Paso 1: personas
  const [guests, setGuests] = useState(2);

  // Paso 2: día, horas del servidor y hora elegida
  const [date, setDate] = useState("");
  const [horas, setHoras] = useState([]);
  const [cargandoHoras, setCargandoHoras] = useState(false);
  const [time, setTime] = useState("");

  // Paso 3: datos del cliente
  const [datos, setDatos] = useState(DATOS_VACIOS);

  // Envío
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [reservaHecha, setReservaHecha] = useState(null);

  const pageRef = useRef(null);

  // 1. Cuando cambian el día o las personas, pedimos las horas libres
  useEffect(() => {
    if (!date) return;

    async function cargarHoras() {
      setCargandoHoras(true);
      setTime("");
      setError(null);
      try {
        const respuesta = await api.get("/api/reservations/availability", {
          params: { date, guests },
        });
        setHoras(respuesta.data);
      } catch (err) {
        console.error(err);
        setError("No hemos podido consultar las horas. Inténtalo de nuevo.");
      } finally {
        setCargandoHoras(false);
      }
    }

    cargarHoras();
  }, [date, guests]);

  // 2. Botones − y + de personas (entre 1 y 10)
  function cambiarPersonas(cantidad) {
    const nuevo = guests + cantidad;
    if (nuevo >= 1 && nuevo <= 10) setGuests(nuevo);
  }

  // 3. Un solo handleChange para los datos personales
  function handleChange(e) {
    setDatos({ ...datos, [e.target.name]: e.target.value });
  }

  // 4. Enviar la reserva
  async function handleSubmit(e) {
    e.preventDefault();
    setEnviando(true);
    setError(null);

    try {
      const respuesta = await api.post("/api/reservations", { ...datos, date, time, guests });
      setReservaHecha(respuesta.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "No hemos podido hacer la reserva.");
    } finally {
      setEnviando(false);
    }
  }

  // 5. Empezar otra reserva
  function nuevaReserva() {
    setReservaHecha(null);
    setGuests(2);
    setDate("");
    setHoras([]);
    setTime("");
    setDatos(DATOS_VACIOS);
  }

  // Animación de la cabecera
  useGSAP(
    () => {
      gsap.fromTo(
        ".reserva-header > *",
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out" }
      );
    },
    { scope: pageRef }
  );

  // Las horas aparecen en cascada cada vez que llegan nuevas
  useGSAP(
    () => {
      if (horas.length === 0) return;
      gsap.fromTo(
        ".reserva-hora",
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.03, ease: "power2.out" }
      );
    },
    { scope: pageRef, dependencies: [horas], revertOnUpdate: true }
  );

  // ===== Pantalla de "reserva recibida" =====
  if (reservaHecha) {
    return (
      <div className="reserva-page" ref={pageRef}>
        <div className="reserva-ok">
          <span className="reserva-ok-icon">◆</span>
          <h1>Reserva recibida</h1>
          <p>
            Gracias, {reservaHecha.name}. Te esperamos el {fechaBonita(date)} a las {time} ({guests}{" "}
            {guests === 1 ? "persona" : "personas"}).
          </p>
          <p className="reserva-ok-small">
            Te hemos enviado un email a {reservaHecha.email}. Te escribiremos de nuevo cuando
            confirmemos la mesa.
          </p>
          <button className="reserva-button" onClick={nuevaReserva}>
            Hacer otra reserva
          </button>
        </div>
      </div>
    );
  }

  // ===== Formulario =====
  return (
    <div className="reserva-page" ref={pageRef}>
      <header className="reserva-header">
        <h1 className="reserva-title">Reservar mesa</h1>
        <p className="reserva-intro">Martes a sábado · Turnos de 19:00 a 23:30</p>
      </header>

      <form className="reserva-form" onSubmit={handleSubmit}>
        {/* ---------- PASO 1 ---------- */}
        <fieldset className="reserva-step">
          <legend>01 · Personas</legend>

          <div className="reserva-personas">
            <button type="button" onClick={() => cambiarPersonas(-1)} disabled={guests === 1}>
              −
            </button>
            <span>
              {guests} {guests === 1 ? "persona" : "personas"}
            </span>
            <button type="button" onClick={() => cambiarPersonas(1)} disabled={guests === 10}>
              +
            </button>
          </div>
        </fieldset>

        {/* ---------- PASO 2 ---------- */}
        <fieldset className="reserva-step">
          <legend>02 · Día y hora</legend>

          <div className="reserva-calendario">
            <Calendario value={date} onChange={setDate} />

            <div className="reserva-horas-box">
              {!date && <p className="reserva-message">Elige un día en el calendario.</p>}

              {date && (
                <>
                  <p className="reserva-fecha">{fechaBonita(date)}</p>

                  {cargandoHoras ? (
                    <p className="reserva-message">Buscando mesas libres…</p>
                  ) : (
                    <div className="reserva-horas">
                      {horas.map((hora) => (
                        <button
                          key={hora.time}
                          type="button"
                          className={time === hora.time ? "reserva-hora active" : "reserva-hora"}
                          disabled={!hora.available}
                          onClick={() => setTime(hora.time)}
                        >
                          {hora.time}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </fieldset>

        {/* ---------- PASO 3 (solo si ya hay hora) ---------- */}
        {time && (
          <fieldset className="reserva-step">
            <legend>03 · Tus datos</legend>

            <div className="reserva-row">
              <label>
                Nombre
                <input name="name" value={datos.name} onChange={handleChange} required />
              </label>
              <label>
                Teléfono
                <input name="phone" type="tel" value={datos.phone} onChange={handleChange} required />
              </label>
            </div>

            <label>
              Email
              <input name="email" type="email" value={datos.email} onChange={handleChange} required />
            </label>

            <label>
              Notas (opcional)
              <textarea
                name="notes"
                rows="3"
                placeholder="Alergias, celebraciones, mesa en la barra…"
                value={datos.notes}
                onChange={handleChange}
              />
            </label>

            <button className="reserva-button" type="submit" disabled={enviando}>
              {enviando ? "Enviando…" : "Confirmar reserva"}
            </button>
          </fieldset>
        )}

        {error && <p className="reserva-error">{error}</p>}
      </form>
    </div>
  );
}

export default ReservationPage;