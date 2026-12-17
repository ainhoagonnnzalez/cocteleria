import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import "./BarSection.css";

gsap.registerPlugin(useGSAP);

// Los cócteles que salen en la barra.
// "alto" = altura de la copa (1 = la más alta), para que un vaso bajo no parezca gigante
const DESTACADOS = [
  { nombre: "Tequila Sunrise", ingredientes: ["Tequila", "Zumo de naranja", "Granadina"], imagen: "/images/cocteles/tequila-sunrise.png", alto: 1 },
  { nombre: "Midnight Garden", ingredientes: ["Pomelo", "Sirope de romero", "Tónica"], imagen: "/images/cocteles/midnight-garden.png", alto: 0.6 },
  { nombre: "Espresso Martini", ingredientes: ["Vodka", "Licor de café", "Espresso"], imagen: "/images/cocteles/espresso-martini.png", alto: 0.95 },
  { nombre: "Rouge 1990", ingredientes: ["Vodka", "Frambuesa", "Agua de rosas", "Lima"], imagen: "/images/cocteles/rouge-1990.png", alto: 0.9 },
  { nombre: "Midnight Old Fashioned", ingredientes: ["Bourbon", "Arce ahumado", "Bitter de chocolate"], imagen: "/images/cocteles/midnight-old-fashioned.png", alto: 0.5 },
];

function BarSection() {
  const [activo, setActivo] = useState(0); // qué cóctel está iluminado
  const [pausado, setPausado] = useState(false); // true mientras el ratón está encima
  const sectionRef = useRef(null);

  // 1. Cada 3 segundos pasamos al siguiente (si no hay ratón encima)
  useEffect(() => {
    if (pausado) return;
    const intervalo = setInterval(() => {
      setActivo((anterior) => (anterior + 1) % DESTACADOS.length);
    }, 3000);
    return () => clearInterval(intervalo); // limpiamos al cambiar o salir
  }, [pausado]);

  // 2. Cada vez que cambia "activo": luces y texto
  useGSAP(
    () => {
      // Todas las copas a la penumbra...
      gsap.to(".bar-glass", { filter: "brightness(0.3)", y: 0, duration: 0.8, ease: "power2.out" });
      // ...y la activa iluminada y un poco hacia arriba
      gsap.to(`.bar-item:nth-child(${activo + 1}) .bar-glass`, {
        filter: "brightness(1.05)", y: -8, duration: 0.8, ease: "power2.out",
      });
      // El texto de la activa aparece línea a línea
      gsap.fromTo(
        `.bar-item:nth-child(${activo + 1}) .bar-info > *`,
        { y: 15, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: "power3.out" }
      );
    },
    { scope: sectionRef, dependencies: [activo] }
  );

  return (
    <section
      className="bar-section"
      ref={sectionRef}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      <p className="bar-kicker">Esta noche en la barra</p>

      <div className="bar-row">
        {DESTACADOS.map((coctel, index) => (
          <div
            key={coctel.nombre}
            className={index === activo ? "bar-item active" : "bar-item"}
            onMouseEnter={() => setActivo(index)}
          >
            <img
              className="bar-glass"
              src={coctel.imagen}
              alt={coctel.nombre}
              style={{ height: `calc(var(--alto-copa) * ${coctel.alto})` }}
            />

            {/* Solo se ve el texto de la activa (lo controla el CSS) */}
            <div className="bar-info">
              <h3>{coctel.nombre}</h3>
              {coctel.ingredientes.map((ing) => (
                <span key={ing}>{ing}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* La barra: encimera y frente */}
      <div className="bar-counter"></div>
    </section>
  );
}

export default BarSection;