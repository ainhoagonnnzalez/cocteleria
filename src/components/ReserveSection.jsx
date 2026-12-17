import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./ReserveSection.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function ReserveSection() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      // 1. La tarjeta sube y se endereza, luego aparece su contenido
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ".story-card", start: "top 80%" },
      });

      tl.fromTo(
        ".story-card",
        { y: 120, rotation: -4, opacity: 0 },
        { y: 0, rotation: 0, opacity: 1, duration: 1.1, ease: "power3.out" }
      )
        .fromTo(
          ".story-card > *:not(.story-dialogo)",
          { y: 15, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.12 },
          "-=0.5"
        )
        // 2. Las frases "a mano" se descubren de izquierda a derecha, como si se escribieran
        .fromTo(
          ".story-dialogo p",
          { clipPath: "inset(0% 100% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1,
            stagger: 0.6,
            ease: "power1.inOut",
            // Al terminar quitamos el recorte: la letra a mano sobresale de su caja
            // (el "?" y el "¿") y, si el recorte se queda puesto, se ve cortada
            clearProps: "clipPath",
          },
          "-=0.6"
        );

      // 3. El texto de la banda de abajo
      gsap.fromTo(
        ".story-bottom > *",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: ".story-bottom", start: "top 85%" },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section className="story" ref={sectionRef}>
      {/* Foto del interior del bar */}
      <div className="story-photo">
        <img src="/images/bar-interior.jpg" alt="Interior del bar con lámparas de cristal y la barra iluminada" />
      </div>

      {/* Banda color vino, con la tarjeta montada encima */}
      <div className="story-band">
        <article className="story-card">
          <p className="story-card-title">The Midnight Lounge</p>

          <p className="story-card-text">
            Termina la semana. Abres el grupo, todo el mundo quiere salir y nadie se decide.
            Al final, la conversación de siempre:
          </p>

          <div className="story-dialogo">
            <p>— ¿Dónde vamos?</p>
            <p className="derecha">— ¿Donde siempre?</p>
          </div>

          <p className="story-card-text">
            Hay sitios a los que se va.
            <br />Y sitios a los que se vuelve.
          </p>
        </article>

        <div className="story-bottom">
          <h2 className="story-title">
            Un lugar para
            <br />
            <em>quedarse un rato más</em>
          </h2>
          <p className="story-text">
            Cócteles preparados al momento, buena música y una mesa esperándote. Tú solo tienes
            que elegir el día.
          </p>
          <div className="story-links">
            <Link to="/reservar" className="story-link">
              Reservar mesa →
            </Link>
            <Link to="/carta" className="story-link secundario">
              Ver la carta →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ReserveSection;
