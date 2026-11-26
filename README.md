# Reciklo — Holding de economía circular

Sitio web de **Reciklo**, holding chileno de reciclaje y servicios industriales: presenta el ecosistema digital de la empresa (ERP para la gestión operativa y financiera, y trazabilidad en ruta para la Ley REP).

🌐 **Sitio:** [rciklo.vercel.app](https://rciklo.vercel.app)

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js (App Router) + React + TypeScript |
| Estilos | Tailwind CSS v4 (`@tailwindcss/postcss`) |
| Animación | Framer Motion + hero propio en JS (`public/holding/`) |
| Íconos | Lucide React |
| Tipografía | Barlow y Barlow Condensed (locales, licencia OFL) + Inter |
| Deploy | Vercel, automático desde `main` |

## Estructura

```
app/
├── layout.tsx            # Metadatos, fuentes, layout raíz
├── page.tsx              # Portada
├── globals.css           # Tailwind + estilos globales
├── holding-hero.css      # Estilos del hero
├── components/
│   └── HoldingHero.tsx   # Hero animado del holding
└── fonts/                # Barlow (woff2 + licencias)
public/
├── holding/holding-hero.js
└── trazabilidad.mp4      # Video demo de trazabilidad
tailwind.config.ts        # Colores de marca (magenta / cian) y animaciones
```

## Correr en local

```bash
npm install
```

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Créditos

- **Ingeniería y desarrollo:** Claudio Núñez Tapia · [Kode_](https://kode-ten.vercel.app)
- **Visión:** Marcela Sánchez Leiva

---

© 2026 Reciklo. Todos los derechos reservados.
