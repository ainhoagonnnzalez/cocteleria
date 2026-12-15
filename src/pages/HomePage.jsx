import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import "./HomePage.css";

gsap.registerPlugin(useGSAP, SplitText);

function HomePage() {
  const heroRef = useRef(null);

  useGSAP(
    () => {
      // Separamos el título en letras, cada una dentro de su "ventana" (mask)
      const titleSplit = SplitText.create(".hero-title-line", { type: "chars", mask: "chars" });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // 1. La foto se enciende y se aleja suavemente
      tl.fromTo(
        ".hero-bg",
        { scale: 1.2, filter: "brightness(0.1)" },
        { scale: 1.05, filter: "brightness(1)", duration: 2.6, ease: "power2.out" }
      )
        // 2. La etiqueta de arriba
        .from(".hero-kicker", { opacity: 0, y: 10, duration: 0.6 }, "-=1.6")
        // 3. Las letras del título suben desde una línea invisible
        .from(
          titleSplit.chars,
          { yPercent: 110, duration: 1.1, stagger: 0.04, ease: "power4.out" },
          "-=1.4"
        )
        // 4. Las etiquetas de los lados aparecen una a una
        .from(".hero-label", { opacity: 0, y: 20, duration: 0.7, stagger: 0.15 }, "-=0.4");

      // 5. Movimiento con el ratón: la foto se desplaza un poco (profundidad)
      const frame = heroRef.current.querySelector(".hero-frame");
      const fondoX = gsap.quickTo(".hero-bg", "x", { duration: 1.2, ease: "power3" });
      const fondoY = gsap.quickTo(".hero-bg", "y", { duration: 1.2, ease: "power3" });

      function moverRaton(evento) {
        const caja = frame.getBoundingClientRect();
        fondoX(((evento.clientX - caja.left) / caja.width - 0.5) * -30);
        fondoY(((evento.clientY - caja.top) / caja.height - 0.5) * -30);
      }

      frame.addEventListener("mousemove", moverRaton);
      return () => frame.removeEventListener("mousemove", moverRaton);
    },
    { scope: heroRef }
  );

  return (
    <section className="hero" ref={heroRef}>
      <div className="hero-frame">
        <div className="hero-bg" aria-hidden="true"></div>
        <div className="hero-overlay" aria-hidden="true"></div>

        {/* Título central */}
        <div className="hero-center">
          <p className="hero-kicker">The · Cocktail Bar</p>
          <h1 className="hero-title">
            <span className="hero-title-line">Midnight</span>
            <span className="hero-title-line">Lounge</span>
          </h1>
        </div>

        {/* Etiquetas a los lados (son enlaces) */}
        <Link to="/carta" className="hero-label hero-side hero-side-left">
          Carta
        </Link>
        <Link to="/reservar" className="hero-label hero-side hero-side-right">
          Reservas
        </Link>
      </div>
    </section>
  );
}

export default HomePage;