import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import MidnightScript from "../components/MidnightScript";
import BarSection from "../components/BarSection";
import QuoteSection from "../components/QuoteSection";
import ReserveSection from "../components/ReserveSection";
import "./HomePage.css";

gsap.registerPlugin(useGSAP, SplitText, DrawSVGPlugin);

function HomePage() {
  const heroRef = useRef(null);

  useGSAP(
    () => {
      const loungeSplit = SplitText.create(".hero-lounge", {
        type: "chars",
        mask: "chars",
      });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        ".hero-bg",
        { scale: 1.2, filter: "brightness(0.1)" },
        {
          scale: 1.05,
          filter: "brightness(1)",
          duration: 1.8,
          ease: "power2.out",
        },
      )
        .from(".hero-kicker", { opacity: 0, y: 10, duration: 0.5 }, "-=1.2")
        .from(
          ".script-letter",
          { drawSVG: "0%", duration: 0.4, stagger: 0.18, ease: "power1.inOut" },
          "-=0.9",
        )
        .to(
          ".script-letter",
          { fill: "#f1e8dc", duration: 0.5, ease: "power2.out" },
          "-=0.2",
        )
        .from(
          loungeSplit.chars,
          { yPercent: 110, duration: 0.8, stagger: 0.05, ease: "power4.out" },
          "-=0.4",
        )
        .from(
          ".hero-label",
          { opacity: 0, y: 20, duration: 0.5, stagger: 0.1 },
          "-=0.4",
        );

      const frame = heroRef.current.querySelector(".hero-frame");
      const fondoX = gsap.quickTo(".hero-bg", "x", {
        duration: 1.2,
        ease: "power3",
      });
      const fondoY = gsap.quickTo(".hero-bg", "y", {
        duration: 1.2,
        ease: "power3",
      });

      function moverRaton(evento) {
        const caja = frame.getBoundingClientRect();
        fondoX(((evento.clientX - caja.left) / caja.width - 0.5) * -30);
        fondoY(((evento.clientY - caja.top) / caja.height - 0.5) * -30);
      }

      frame.addEventListener("mousemove", moverRaton);
      return () => frame.removeEventListener("mousemove", moverRaton);
    },
    { scope: heroRef },
  );

  return (
    <>
      <section className="hero" ref={heroRef}>
        <div className="hero-frame">
          <div className="hero-bg" aria-hidden="true"></div>
          <div className="hero-overlay" aria-hidden="true"></div>

          <div className="hero-center">
            <p className="hero-kicker">The · Cocktail Bar</p>
            <h1 className="hero-title">
              <MidnightScript className="hero-script" />
              <span className="hero-lounge">Lounge</span>
            </h1>
          </div>

          <Link to="/carta" className="hero-label hero-side hero-side-left">
            Carta
          </Link>
          <Link to="/reservar" className="hero-label hero-side hero-side-right">
            Reservas
          </Link>
        </div>
      </section>

      <QuoteSection />
      {/* Segunda sección: el viaje por las décadas */}
      <BarSection />

      <ReserveSection />
    </>
  );
}

export default HomePage;
