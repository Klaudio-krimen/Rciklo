"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import HoldingHero from './components/HoldingHero';
import { ShieldCheck, BarChart3, Smartphone, ArrowRight, Zap, Layout, Globe, Mail } from 'lucide-react';

// --- COMPONENTES DE ANIMACIÓN (ESTILO STARTUPLAB) ---

const FadeIn = ({ children, delay = 0, y = 20 }: { children: React.ReactNode, delay?: number, y?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.8, delay: delay, ease: [0.21, 0.47, 0.32, 0.98] }}
  >
    {children}
  </motion.div>
);

const StaggerContainer = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial="hidden"
    whileInView="show"
    viewport={{ once: true }}
    variants={{
      hidden: { opacity: 0 },
      show: {
        opacity: 1,
        transition: { staggerChildren: 0.2 }
      }
    }}
  >
    {children}
  </motion.div>
);

export default function RecikloPro() {
  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white selection:bg-[#D400FF]">
      
      {/* NAVBAR */}
      <nav className="fixed w-full z-50 py-6 px-10 flex justify-between items-center bg-black/20 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-tr from-[#D400FF] to-[#00F2FF] rounded flex items-center justify-center font-bold text-xs">R</div>
          <span className="text-xl font-black tracking-tighter uppercase">RCIKLO</span>
        </div>
        <div className="hidden md:flex gap-10 text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">
          <a href="#vision" className="hover:text-white transition-colors">Visión</a>
          <a href="#ingenieria" className="hover:text-white transition-colors">Ingeniería</a>
          <a href="#soluciones" className="hover:text-white transition-colors">SaaS</a>
          <button className="text-[#00F2FF] border border-[#00F2FF]/20 px-4 py-1 rounded hover:bg-[#00F2FF]/10 transition-all">ERP Login</button>
        </div>
      </nav>

      {/* HERO: Holding Coopera Pro × Rciklo (motion graphic de 15 s) */}
      <HoldingHero />

      {/* SECCIÓN BENTO GRID - AQUÍ ESTÁ EL CAMBIO */}
      <section id="soluciones" className="py-32 max-w-7xl mx-auto px-6">
        <StaggerContainer>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* CARD ERP */}
            <motion.div 
              variants={{ hidden: { opacity: 0, scale: 0.95 }, show: { opacity: 1, scale: 1 } }}
              className="md:col-span-7 group relative bg-[#111] border border-white/5 p-12 rounded-sm overflow-hidden"
            >
              <BarChart3 className="text-[#00F2FF] mb-8 group-hover:scale-110 transition-transform duration-700" size={40} />
              <h3 className="text-4xl font-black mb-4 uppercase tracking-tighter italic">SaaS ERP Pro</h3>
              <p className="text-gray-500 max-w-sm">Ecosistema digital para la gestión operativa y financiera de empresas circulares.</p>
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#00F2FF]/5 blur-[100px] rounded-full" />
            </motion.div>

            {/* CARD Rciklo CON VIDEO DE YOUTUBE */}
            <motion.div 
              variants={{ hidden: { opacity: 0, scale: 0.95 }, show: { opacity: 1, scale: 1 } }}
              className="md:col-span-5 bg-[#111] border border-white/5 rounded-sm overflow-hidden flex flex-col group"
            >
              <div className="p-10">
                <div className="flex justify-between items-start mb-4">
                    <Smartphone className="text-[#D400FF]" size={32} />
                    <span className="text-[8px] font-black tracking-[0.3em] text-[#D400FF] border border-[#D400FF]/30 px-2 py-1 rounded">LIVE DEMO</span>
                </div>
                <h3 className="text-2xl font-black mb-2 uppercase italic tracking-tighter">Rciklo</h3>
                <p className="text-gray-500 text-sm">Control de trazabilidad en ruta para dispositivos móviles.</p>
              </div>
              
              {/* VIDEO EMBED */}
              <div className="relative w-full aspect-video bg-black">
                <iframe 
                  className="absolute inset-0 w-full h-full grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
                  src="https://www.youtube.com/embed/FeZ2ONbw6G0?si=p7YFvXq7Qf7p_Z2F&autoplay=0&controls=1&rel=0&modestbranding=1" 
                  title="Rciklo App Demo"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                  allowFullScreen
                ></iframe>
              </div>
            </motion.div>

          </div>
        </StaggerContainer>
      </section>

      {/* SECCIÓN TRAZABILIDAD */}
      <section id="rep" className="py-32 border-y border-white/5 bg-[#050505]">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">
          <FadeIn y={0} delay={0.2}>
            <div className="space-y-8">
              <span className="text-[#00F2FF] font-black text-[10px] tracking-[0.5em] uppercase">Compliance & Tech</span>
              <h2 className="text-5xl md:text-7xl font-black leading-none uppercase tracking-tighter italic">Ley REP <br /> 100% Digital.</h2>
              <p className="text-gray-500 leading-relaxed font-light">
                Nuestra arquitectura de software garantiza integridad de datos en cada etapa del ciclo de vida del residuo. 
                Reportes auditables en tiempo real bajo estándares internacionales.
              </p>
              <div className="flex gap-6">
                 <ShieldCheck className="text-[#D400FF]" size={40} />
                 <Globe className="text-[#00F2FF]" size={40} />
              </div>
            </div>
          </FadeIn>
          
          <FadeIn y={40} delay={0.4}>
            <div className="aspect-square bg-white text-black p-8 sm:p-16 flex flex-col justify-center items-center text-center">
              <div className="text-[8rem] sm:text-[12rem] font-black leading-none mb-4 tracking-tighter">99<span className="text-[#D400FF]">.</span></div>
              <p className="font-black text-[10px] tracking-[0.5em] uppercase italic">Data Accuracy Certified</p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-20 text-center border-t border-white/5">
        <FadeIn delay={0.2}>
          <div className="text-xl font-black mb-10 tracking-widest uppercase">RCIKLO</div>
          <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-12 px-6 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-10">
            <span>Engineering: Claudio Núñez Tapia</span>
            <span>Vision: Marcela Sánchez Leiva</span>
          </div>
          <p className="text-gray-700 text-[8px] uppercase tracking-[0.4em]">© 2026 KODE_ Engineering Division | Santiago, Chile</p>
        </FadeIn>
      </footer>

    </main>
  );
}
