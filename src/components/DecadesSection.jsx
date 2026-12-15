import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./DecadesSection.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const DECADAS = [
  {
    year: "70s",
    title: "La era dorada",
    text: "Bolas de espejos, soul y terciopelo.",
    cocktail: "Tequila Sunrise",
    image: "/images/decadas/70s.jpg",
  },
  {
    year: "80s",
    title: "Luces de ciudad",
    text: "Sintetizadores y bares de hotel.",
    cocktail: "Espresso Martini",
    image: "/images/decadas/80s.jpg",
  },
  {
    year: "90s",
    title: "El cóctel vuelve",
    text: "Copas de colores en la gran ciudad.",
    cocktail: "Cosmopolitan",
    image: "/images/decadas/90s.jpg",
  },
  {
    year: "2000s",
    title: "El nuevo milenio",
    text: "Hierbabuena, lima y verano eterno.",
    cocktail: "Mojito",
    image: "/images/decadas/2000s.jpg",
  },
];

function DecadesSection() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      // El título y las fichas aparecen suavemente al llegar a la sección (solo una vez)
      gsap.from(".decades-header > *", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".decades-header",
          start: "top 85%", // cuando la parte de arriba llega al 85% de la pantalla
          once: true, // solo la primera vez
        },
      });

      gsap.from(".decade-card", {
        y: 60,
        opacity: 0,
        duration: 0.9,
        stagger: 0.15, // una detrás de otra
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".decades-grid",
          start: "top 80%",
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section className="decades" ref={sectionRef}>
      <div className="decades-header">
        <p className="decades-kicker">Nuestra carta</p>
        <h2 className="decades-title">A través de las décadas</h2>
        <p className="decades-intro">
          Cuatro épocas, cuatro maneras de entender la noche. Elige tu década.
        </p>
      </div>

      <div className="decades-grid">
        {DECADAS.map((decada) => (
          <article key={decada.year} className="decade-card">
            <div className="decade-photo">
              <img src={decada.image} alt={decada.cocktail} />
              <span className="decade-year">{decada.year}</span>
            </div>

            <h3 className="decade-title">{decada.title}</h3>
            <p className="decade-text">{decada.text}</p>
            <p className="decade-cocktail">
              <span>Cóctel de la época</span>
              {decada.cocktail}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default DecadesSection;