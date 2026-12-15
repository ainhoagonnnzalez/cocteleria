import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="navbar-logo">
        The Midnight Lounge
      </Link>

      <nav className="navbar-links">
        <NavLink to="/carta">Carta</NavLink>
        <NavLink to="/reservar" className="navbar-button">
          Reservar
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;