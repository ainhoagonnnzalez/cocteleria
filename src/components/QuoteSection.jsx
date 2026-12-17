import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import "./QuoteSection.css";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

function QuoteSection() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      // 1. Partimos la frase en palabras sueltas
      const split = SplitText.create(".quote-text", { type: "words" });

      // 2. Las palabras pasan de casi apagadas a encendidas, una detrás de otra.
      //    "scrub: true" ata la animación al scroll: si bajas se encienden, si subes se apagan.
      gsap.fromTo(
        split.words,
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: {
            trigger: ".quote-text",
            start: "top 80%", // empieza cuando la frase entra por abajo
            end: "bottom 45%", // acaba cuando llega a media pantalla
            scrub: true,
          },
        }
      );

      // 3. La firma aparece al final
      gsap.from(".quote-signature", {
        opacity: 0,
        y: 15,
        duration: 0.8,
        scrollTrigger: { trigger: ".quote-signature", start: "top 85%" },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section className="quote-section" ref={sectionRef}>
      <span className="quote-mark">◆</span>

      <p className="quote-text">
        Aquí la noche no tiene prisa. Cada cóctel se prepara como si fuera el único.
      </p>

      <p className="quote-signature">— The Midnight Lounge</p>
    </section>
  );
}

export default QuoteSection;