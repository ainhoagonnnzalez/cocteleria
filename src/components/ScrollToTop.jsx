import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Cada vez que cambia la ruta (/carta, /reservar...), subimos al principio de la página.
// No pinta nada en pantalla: por eso devuelve null.
function ScrollToTop() {
  const { pathname } = useLocation(); // la ruta actual, p. ej. "/reservar"

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]); // se ejecuta cada vez que cambia la ruta

  return null;
}

export default ScrollToTop;
