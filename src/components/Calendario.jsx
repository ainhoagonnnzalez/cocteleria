import { useState } from "react";
import "./Calendario.css";

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
const DIAS_SEMANA = ["L", "M", "X", "J", "V", "S", "D"];
const DIAS_CERRADO = [0, 1]; // getDay(): 0 = domingo, 1 = lunes
const MESES_ADELANTE = 12; // cuántos meses se pueden ver hacia delante

// Convierte una fecha en texto "2026-12-19" (el formato que espera el servidor)
function aTexto(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// value = el día elegido ("2026-12-19") · onChange = función para cambiarlo
function Calendario({ value, onChange }) {
  // Hoy a las 00:00, para comparar solo días (sin horas)
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  // El mes que estamos viendo (siempre el día 1 de ese mes)
  const [mesVisible, setMesVisible] = useState(new Date(hoy.getFullYear(), hoy.getMonth(), 1));

  const anio = mesVisible.getFullYear();
  const mes = mesVisible.getMonth();

  // ¿Cuántos días tiene este mes? El "día 0" del mes siguiente es el último de este
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();

  // ¿Cuántos huecos vacíos antes del día 1? (la semana empieza en lunes)
  const huecos = (new Date(anio, mes, 1).getDay() + 6) % 7;

  // Montamos la cuadrícula: primero los huecos (null) y luego los días
  const celdas = [];
  for (let i = 0; i < huecos; i++) celdas.push(null);
  for (let d = 1; d <= diasEnMes; d++) celdas.push(new Date(anio, mes, d));

  // Límites de las flechas
  const esPrimerMes = anio === hoy.getFullYear() && mes === hoy.getMonth();
  const ultimoMes = new Date(hoy.getFullYear(), hoy.getMonth() + MESES_ADELANTE, 1);
  const esUltimoMes = mesVisible >= ultimoMes;

  function cambiarMes(cantidad) {
    setMesVisible(new Date(anio, mes + cantidad, 1));
  }

  return (
    <div className="cal">
      {/* Cabecera: flecha · mes y año · flecha */}
      <div className="cal-header">
        <button type="button" className="cal-flecha" onClick={() => cambiarMes(-1)} disabled={esPrimerMes}>
          ←
        </button>
        <p className="cal-mes">
          {MESES[mes]} <span>{anio}</span>
        </p>
        <button type="button" className="cal-flecha" onClick={() => cambiarMes(1)} disabled={esUltimoMes}>
          →
        </button>
      </div>

      {/* Iniciales de los días */}
      <div className="cal-grid">
        {DIAS_SEMANA.map((dia) => (
          <span key={dia} className="cal-semana">
            {dia}
          </span>
        ))}

        {/* Los días */}
        {celdas.map((fecha, index) => {
          if (fecha === null) return <span key={`vacio-${index}`}></span>;

          const texto = aTexto(fecha);
          const noDisponible = fecha < hoy || DIAS_CERRADO.includes(fecha.getDay());

          let clases = "cal-dia";
          if (texto === value) clases += " active";
          if (texto === aTexto(hoy)) clases += " hoy";

          return (
            <button
              key={texto}
              type="button"
              className={clases}
              disabled={noDisponible}
              onClick={() => onChange(texto)}
            >
              {fecha.getDate()}
            </button>
          );
        })}
      </div>

      <p className="cal-nota">Domingo y lunes cerrado</p>
    </div>
  );
}

export default Calendario;