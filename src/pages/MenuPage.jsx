import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import api from "../services/api";
import "./MenuPage.css";

gsap.registerPlugin(useGSAP);

// Las pestañas de la carta
const CATEGORIAS = [
  { id: "todas", nombre: "Todos" },
  { id: "clásicos", nombre: "Clásicos" },
  { id: "de autor", nombre: "De autor" },
  { id: "aperitivos", nombre: "Aperitivos" },
  { id: "sin alcohol", nombre: "Sin alcohol" },
];

function MenuPage() {
  const [cocteles, setCocteles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [filtro, setFiltro] = useState("todas");
  // Guardamos los ids de los cócteles cuya foto no ha cargado
  const [fotosRotas, setFotosRotas] = useState([]);

  const pageRef = useRef(null);

  // 1. Pedimos la carta al servidor al abrir la página
  useEffect(() => {
    async function cargarCarta() {
      try {
        const respuesta = await api.get("/api/cocktails");
        setCocteles(respuesta.data);
      } catch (err) {
        console.error(err);
        setError("No hemos podido cargar la carta. Inténtalo de nuevo más tarde.");
      } finally {
        setCargando(false);
      }
    }

    cargarCarta();
  }, []);

  // 2. Los cócteles que se ven: todos, o solo los de la pestaña elegida
  const coctelesVisibles =
    filtro === "todas" ? cocteles : cocteles.filter((coctel) => coctel.category === filtro);

  // 3. Animación de la cabecera (una vez)
  useGSAP(
    () => {
      gsap.fromTo(
        ".menu-header > *",
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out" }
      );
    },
    { scope: pageRef }
  );

  // 4. Animación de las fichas: al llegar los datos y al cambiar de pestaña
  useGSAP(
    () => {
      if (cocteles.length === 0) return;

      gsap.fromTo(
        ".menu-card",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: "power3.out" }
      );
    },
    { scope: pageRef, dependencies: [filtro, cocteles], revertOnUpdate: true }
  );

  return (
    <div className="menu-page" ref={pageRef}>
      <header className="menu-header">
        <h1 className="menu-title">Nuestra carta</h1>
        <div className="menu-ornament" aria-hidden="true">
          <span></span>
          <i>◆</i>
          <span></span>
        </div>
        <p className="menu-intro">Cócteles de autor y clásicos de cuatro décadas, preparados al momento.</p>
      </header>

      {/* Pestañas */}
      <nav className="menu-tabs">
        {CATEGORIAS.map((cat) => (
          <button
            key={cat.id}
            className={filtro === cat.id ? "menu-tab active" : "menu-tab"}
            onClick={() => setFiltro(cat.id)}
          >
            {cat.nombre}
          </button>
        ))}
      </nav>

      {cargando && <p className="menu-message">Cargando la carta…</p>}
      {error && <p className="menu-message">{error}</p>}

      {/* Las fichas */}
      {!cargando && !error && (
        <div className="menu-grid">
          {coctelesVisibles.map((coctel) => (
            <article key={coctel._id} className="menu-card">
              <div className="menu-card-photo">
                {/* Si la foto existe y no ha fallado, la mostramos; si no, se ve el fondo con el nombre */}
                {coctel.image && !fotosRotas.includes(coctel._id) ? (
                  <img
                    src={coctel.image}
                    alt={coctel.name}
                    onError={() => setFotosRotas([...fotosRotas, coctel._id])}
                  />
                ) : (
                  <span className="menu-card-placeholder">{coctel.name}</span>
                )}
              </div>

              <div className="menu-card-body">
                <h2 className="menu-card-name">{coctel.name}</h2>
                <p className="menu-card-description">{coctel.description}</p>
                <p className="menu-card-price">{coctel.price} €</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default MenuPage;