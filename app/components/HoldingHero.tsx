"use client";

import Script from "next/script";

/*
 * HERO "Holding Coopera Pro × Rciklo" (motion graphic de 15 s).
 * Mismo marcado que el home de Coopera Pro; el motor y los estilos vienen del sitio de Coopera Pro:
 *   public/holding/holding-hero.js  ← sitio-web/js/holding-hero.js
 *   app/holding-hero.css            ← sitio-web/css/holding-hero.css
 * No editar esas copias aquí: se reemplazan desde la fuente.
 */

declare global {
  interface Window {
    HeroHolding?: { iniciar: () => void; DURACION: number };
  }
}

const Flecha = ({ abajo = false }: { abajo?: boolean }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path
      d={abajo ? "M8 3v10M4 9l4 4 4-4" : "M4 12 12 4M6 4h6v6"}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function HoldingHero() {
  return (
    <section className="hh" data-holding-hero aria-labelledby="hh-titulo">
      <canvas className="hh-lienzo" aria-hidden="true" />
      <div className="hh-escena" aria-hidden="true">
        <p className="hh-grande">
          <span data-hh="chars" data-in="0.08" data-out="3.9">Cada residuo</span>
          <br />
          <em data-hh="chars" data-in="0.62" data-out="4.02">tiene un ciclo.</em>
        </p>
      </div>
      <div className="hh-marca hh-marca-a" aria-hidden="true">
        <strong data-hh="fade" data-in="5.05" data-out="7.65">Coopera<b>Pro</b></strong>
        <span data-hh="fade" data-in="5.65" data-out="7.65">Recicla · prospera · coopera</span>
      </div>
      <div className="hh-marca hh-marca-b" aria-hidden="true">
        <strong data-hh="fade" data-in="5.3" data-out="7.7"><b>R</b>ciklo</strong>
        <span data-hh="fade" data-in="5.9" data-out="7.65">Reciclaje y servicios industriales</span>
      </div>
      <p className="hh-puente" aria-hidden="true" data-hh="fade" data-in="6.25" data-out="7.65">
        Dos marcas · un mismo ciclo
      </p>
      <div className="hh-final">
        <p className="hh-eyebrow" data-hh="fade" data-in="0">Holding de economía circular · Chile</p>
        <h1 id="hh-titulo" className="hh-lockup" data-hh="fade" data-in="9.0">
          <span className="hh-nombre">Coopera <span className="hh-cp-pro">Pro</span></span>{" "}
          <span className="hh-nombre"><span className="hh-x">/</span>{" "}
          <span className="hh-rk-r">R</span><span className="hh-rk">ciklo</span></span>
        </h1>
        <span className="hh-linea" aria-hidden="true" data-hh="wipe" data-in="9.55" />
        <p className="hh-bajada" data-hh="fade" data-in="9.85">Del residuo al valor. Juntos.</p>
        <div className="hh-ctas" data-hh="fade" data-in="0.2">
          <a className="hh-btn hh-btn-principal" href="https://www.cooperapro.cl" target="_blank" rel="noopener noreferrer">
            Conoce Coopera Pro <Flecha />
          </a>
          <a className="hh-btn hh-btn-secundario" href="#soluciones">
            Conoce Rciklo <Flecha abajo />
          </a>
        </div>
      </div>
      <button type="button" className="hh-pausa" data-hh-pausa hidden>Pausar</button>
      <div className="hh-progreso" aria-hidden="true"><span /></div>
      <Script
        src="/holding/holding-hero.js"
        strategy="afterInteractive"
        onReady={() => window.HeroHolding?.iniciar()}
        onError={() => document.querySelector("[data-holding-hero]")?.classList.add("hh-sin-canvas")}
      />
    </section>
  );
}
