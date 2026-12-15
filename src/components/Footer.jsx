import { Link } from "react-router-dom";
import MidnightScript from "./MidnightScript";
import "./Footer.css";

function Footer() {
  // Así el año del copyright se actualiza solo cada año
  const anio = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-top">
        {/* Columna 1: logo y frase */}
        <div className="footer-brand">
          <p className="footer-the">The</p>
          <MidnightScript className="footer-script" />
          <p className="footer-lounge">Lounge</p>
          <p className="footer-tagline">Cócteles de autor y música de cuatro décadas.</p>
        </div>

        {/* Columna 2: horario */}
        <div className="footer-column">
          <h3 className="footer-heading">Horario</h3>
          <p>Martes a jueves · 19:00 – 01:00</p>
          <p>Viernes y sábado · 19:00 – 02:30</p>
          <p>Domingo y lunes · Cerrado</p>
        </div>

        {/* Columna 3: dónde estamos */}
        <div className="footer-column">
          <h3 className="footer-heading">Dónde estamos</h3>
          <p>Barcelona</p>
          <p>reservas@midnightlounge.com</p>
        </div>

        {/* Columna 4: enlaces */}
        <div className="footer-column">
          <h3 className="footer-heading">Explora</h3>
          <Link to="/carta">Carta</Link>
          <Link to="/reservar">Reservar mesa</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {anio} The Midnight Lounge</p>
        <p>Proyecto de portfolio · Diseño y desarrollo: Ainhoa González</p>
      </div>
    </footer>
  );
}

export default Footer;