/*
 * HERO "Holding Coopera Pro × Rciklo": motion graphic de 15 s en canvas 2D + texto real en el DOM.
 *
 * Fuente única: sitio-web/js/holding-hero.js. La copia de rciklo-web/public/holding/ se reemplaza
 * desde aquí (no editarla por separado).
 *
 * Todo el cuadro es una función pura del tiempo t (segundos): buscar(t) pinta cualquier instante,
 * hacia adelante o atrás. Eso permite pausar sin deriva y exportar el video cuadro a cuadro
 * (tools/holding-video/). Sin dependencias; se carga con <script src> (la CSP no admite inline).
 *
 * Guion (s):
 *   0,0–4,0  material en profundidad + "Cada residuo / tiene un ciclo."
 *   1,8–4,7  el material converge en un anillo de dos flechas
 *   4,6–7,8  dos anillos iluminados; las marcas entran completas
 *   7,8–9,2  los anillos se entrelazan y emiten una onda de luz
 *   9,0–15   cierre legible. Contexto y acciones disponibles desde el inicio.
 *
 * API: el elemento [data-holding-hero] recibe .holdingHero (instancia) y emite "holding:fin".
 */
(function () {
    'use strict';

    var DURACION = 15;
    var TAU = Math.PI * 2;

    // Paleta: Coopera Pro (logo y sitio) y Rciklo (solo su logo: verde y carbón, aclarados para fondo oscuro).
    var COLOR = {
        fondo: [12, 18, 18],
        navy: [28, 35, 32],
        verdeCP: [85, 183, 74],
        crema: [236, 232, 216],
        cobre: [176, 128, 74],
        verdeRK: [11, 107, 53],
        verdeRKluz: [38, 160, 88],
        plata: [170, 179, 189]
    };

    function limitar(v, a, b) { return v < a ? a : v > b ? b : v; }
    function tramo(t, a, b) { return limitar((t - a) / (b - a), 0, 1); }
    function salida3(x) { return 1 - Math.pow(1 - x, 3); }
    function entradaSalida3(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function mezclar(a, b, k) { return a + (b - a) * k; }
    function rgba(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; }
    function mezclarColor(a, b, k) { return [mezclar(a[0], b[0], k), mezclar(a[1], b[1], k), mezclar(a[2], b[2], k)]; }

    // PRNG con semilla: las partículas son las mismas en cada carga y en cada cuadro exportado.
    function generador(semilla) {
        return function () {
            semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0;
            var r = Math.imul(semilla ^ semilla >>> 15, 1 | semilla);
            r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r;
            return ((r ^ r >>> 14) >>> 0) / 4294967296;
        };
    }

    /* ---------- Texto: divide en letras y anima según t ---------- */
    function TextoAnimado(el) {
        this.el = el;
        this.efecto = el.getAttribute('data-hh') || 'fade';
        this.entra = parseFloat(el.getAttribute('data-in')) || 0;
        var sale = el.getAttribute('data-out');
        // Sin data-out el texto queda hasta el final (un número finito: Infinity daría NaN en tramo()).
        this.sale = sale === null ? 1e6 : parseFloat(sale);
        this.letras = [];
        if (this.efecto === 'chars') this.dividir();
    }
    TextoAnimado.prototype.dividir = function () {
        var el = this.el;
        var letras = this.letras;
        // El lector de pantalla lee la frase completa, no letra por letra.
        if (!el.closest('[aria-hidden="true"]')) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
        (function recorrer(nodo) {
            Array.prototype.slice.call(nodo.childNodes).forEach(function (hijo) {
                if (hijo.nodeType === 1) { recorrer(hijo); return; }
                if (hijo.nodeType !== 3) return;
                var frag = document.createDocumentFragment();
                hijo.textContent.split(/(\s+)/).forEach(function (trozo) {
                    if (!trozo) return;
                    if (/^\s+$/.test(trozo)) { frag.appendChild(document.createTextNode(' ')); return; }
                    var palabra = document.createElement('span');
                    palabra.className = 'hh-palabra';
                    palabra.setAttribute('aria-hidden', 'true');
                    Array.from(trozo).forEach(function (ch) {
                        var caja = document.createElement('span');
                        caja.className = 'hh-letra';
                        var l = document.createElement('span');
                        l.textContent = ch;
                        caja.appendChild(l);
                        palabra.appendChild(caja);
                        letras.push(l);
                    });
                    frag.appendChild(palabra);
                });
                nodo.replaceChild(frag, hijo);
            });
        })(el);
    };
    TextoAnimado.prototype.pintar = function (t) {
        var el = this.el;
        // Navegación y contexto no se ocultan detrás de la película promocional.
        if (el.matches('.hh-ctas, .hh-eyebrow')) return;
        // Los elementos asentados no necesitan reescribir estilos en cada cuadro.
        var estado = t < this.entra ? 'antes' : t > this.sale + 1 ? 'despues' :
            t > this.entra + 1.1 && t < this.sale ? 'quieto' : 'animando';
        if (estado !== 'animando' && estado === this.estado) return;
        this.estado = estado;
        if (this.efecto === 'chars') {
            var n = this.letras.length;
            var paso = Math.min(0.032, 0.38 / Math.max(n, 1));
            var visible = false;
            for (var i = 0; i < n; i++) {
                var p = tramo(t, this.entra + i * paso, this.entra + i * paso + 0.48);
                var e = salida3(p);
                var o = Math.pow(tramo(t, this.sale + i * paso * 0.35, this.sale + i * paso * 0.35 + 0.34), 3);
                var y = (1 - e) * 105 - o * 105;
                var s = this.letras[i].style;
                s.transform = 'translate3d(0,' + y.toFixed(2) + '%,0)';
                s.opacity = (Math.min(p * 1.6, 1) * (1 - o)).toFixed(3);
                if (p > 0 && o < 1) visible = true;
            }
            el.style.visibility = visible ? 'visible' : 'hidden';
            return;
        }
        var out = Math.pow(tramo(t, this.sale, this.sale + 0.35), 3);
        var pin = tramo(t, this.entra, this.entra + 0.6);
        var ein = salida3(pin);
        if (this.efecto === 'wipe') {
            el.style.clipPath = 'inset(0 ' + ((1 - ein) * 100).toFixed(2) + '% 0 0)';
            el.style.opacity = (1 - out).toFixed(3);
        } else {
            el.style.opacity = (ein * (1 - out)).toFixed(3);
            el.style.transform = 'translate3d(0,' + ((1 - ein) * 18 - out * 12).toFixed(2) + 'px,0)';
        }
        el.style.visibility = pin > 0 && out < 1 ? 'visible' : 'hidden';
    };

    /* ---------- El hero ---------- */
    function HeroHolding(raiz) {
        this.raiz = raiz;
        this.lienzo = raiz.querySelector('.hh-lienzo');
        this.ctx = this.lienzo && this.lienzo.getContext ? this.lienzo.getContext('2d') : null;
        this.barra = raiz.querySelector('.hh-progreso span');
        this.boton = raiz.querySelector('[data-hh-pausa]');
        this.textos = Array.prototype.map.call(raiz.querySelectorAll('[data-hh]'), function (el) { return new TextoAnimado(el); });
        this.movimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.captura = /[?&]hh-captura\b/.test(location.search);
        this.t = 0;
        this.corriendo = false;
        this.pausadoUsuario = false;
        this.visible = true;
        this.raf = null;
        this.ultimo = 0;
        this.cuadro = this.cuadro.bind(this);
        raiz.holdingHero = this;
        if (!this.ctx) { raiz.classList.add('hh-sin-canvas'); this.buscar(DURACION); return; }
        raiz.classList.add('hh-activo');
        this.redimensionar();
        this.conectar();
        if (this.captura) { raiz.classList.add('hh-captura'); window.__holdingHero = this; this.buscar(0); return; }
        if (this.movimiento.matches) { this.buscar(DURACION); this.actualizarBoton(); return; }
        this.buscar(0);
        this.actualizarBoton();
        this.reproducir();
    }

    HeroHolding.prototype.conectar = function () {
        var self = this;
        function redibujar() {
            if (!self.ctx) return;
            try { self.redimensionar(); self.pintar(self.t); } catch (error) { self.fallar(error); }
        }
        if ('ResizeObserver' in window) {
            new ResizeObserver(redibujar).observe(this.raiz);
        } else {
            window.addEventListener('resize', redibujar);
        }
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (e) { self.visible = e[0].isIntersecting; self.alternar(); }, { threshold: 0.15 }).observe(this.raiz);
        }
        document.addEventListener('visibilitychange', function () { self.alternar(); });
        if (this.movimiento.addEventListener) {
            this.movimiento.addEventListener('change', function (e) {
                if (e.matches) { self.detener(); self.buscar(DURACION); } else { self.alternar(); }
                self.actualizarBoton();
            });
        }
        // Al usar las acciones, fijar el cierre para que la navegación no avance automáticamente.
        this.raiz.addEventListener('focusin', function (e) {
            if (self.t < DURACION && e.target.closest('.hh-ctas')) { self.detener(); self.buscar(DURACION); self.actualizarBoton(); }
        });
        if (this.boton) {
            this.boton.addEventListener('click', function () {
                if (self.t >= DURACION) { self.reiniciar(); return; }
                self.pausadoUsuario = !self.pausadoUsuario;
                self.alternar();
                self.actualizarBoton();
            });
        }
    };

    HeroHolding.prototype.actualizarBoton = function () {
        if (!this.boton) return;
        var fin = this.t >= DURACION;
        this.boton.hidden = this.movimiento.matches || !this.ctx;
        this.boton.textContent = fin ? 'Repetir' : this.pausadoUsuario ? 'Reanudar' : 'Pausar';
        this.boton.setAttribute('aria-label', fin ? 'Repetir animación' : this.pausadoUsuario ? 'Reanudar animación' : 'Pausar animación');
        this.raiz.classList.toggle('hh-pausado', this.pausadoUsuario);
    };

    HeroHolding.prototype.alternar = function () {
        var debe = !this.captura && !this.pausadoUsuario && this.visible && !document.hidden && !this.movimiento.matches && this.t < DURACION;
        if (debe) this.reproducir(); else this.detener();
    };
    HeroHolding.prototype.reproducir = function () {
        if (this.corriendo || this.pausadoUsuario || !this.visible || document.hidden || this.t >= DURACION) return;
        this.corriendo = true;
        this.ultimo = 0;
        this.raf = requestAnimationFrame(this.cuadro);
    };
    HeroHolding.prototype.detener = function () {
        this.corriendo = false;
        if (this.raf !== null) cancelAnimationFrame(this.raf);
        this.raf = null;
    };
    HeroHolding.prototype.reiniciar = function () {
        this.detener();
        this.pausadoUsuario = false;
        this.buscar(this.movimiento.matches || !this.ctx ? DURACION : 0);
        this.actualizarBoton();
        if (!this.movimiento.matches) this.reproducir();
    };
    HeroHolding.prototype.cuadro = function (ahora) {
        if (!this.corriendo) return;
        var dt = this.ultimo ? Math.min((ahora - this.ultimo) / 1000, 0.1) : 0;
        this.ultimo = ahora;
        try { this.buscar(this.t + dt); } catch (error) { this.fallar(error); return; }
        if (this.t >= DURACION) {
            this.detener();
            this.actualizarBoton();
            this.raiz.dispatchEvent(new CustomEvent('holding:fin'));
            return;
        }
        this.raf = requestAnimationFrame(this.cuadro);
    };

    HeroHolding.prototype.buscar = function (t) {
        this.t = limitar(t, 0, DURACION);
        for (var i = 0; i < this.textos.length; i++) this.textos[i].pintar(this.t);
        if (this.barra) this.barra.style.transform = 'scaleX(' + (this.t / DURACION).toFixed(4) + ')';
        if (this.ctx) this.pintar(this.t);
    };

    HeroHolding.prototype.fallar = function (error) {
        this.detener();
        this.ctx = null;
        this.raiz.classList.add('hh-sin-canvas');
        this.buscar(DURACION);
        if (this.boton) this.boton.hidden = true;
        console.error(error);
    };

    /* ---------- Geometría y partículas ---------- */
    HeroHolding.prototype.redimensionar = function () {
        var r = this.raiz.getBoundingClientRect();
        var w = Math.max(1, Math.round(r.width));
        var h = Math.max(1, Math.round(r.height));
        // Límite de píxeles explícito: menos trabajo de rasterización en pantallas móviles densas.
        var dpr = Math.min(window.devicePixelRatio || 1, w < 640 ? 1.5 : 1.75);
        if (w === this.w && h === this.h && dpr === this.dpr) return;
        this.w = w; this.h = h; this.dpr = dpr;
        this.lienzo.width = Math.round(w * dpr);
        this.lienzo.height = Math.round(h * dpr);
        // Mismo corte que la media query de holding-hero.css (rótulos de cada marca).
        this.movil = w < 640;
        var m = Math.min(w, h);
        this.geo = {
            C: [w / 2, h * 0.5],
            R: m * (this.movil ? 0.4 : 0.33),
            A: this.movil ? [w / 2, h * 0.35] : [w * 0.3, h * 0.47],
            B: this.movil ? [w / 2, h * 0.62] : [w * 0.7, h * 0.47],
            r2: this.movil ? Math.min(w * 0.25, h * 0.115) : Math.min(w * 0.13, h * 0.22),
            F: [w / 2, h * 0.31],
            rf: Math.min(m * 0.1, h * 0.085, 92)
        };
        this.geo.sep = this.geo.rf * 0.62;
        this.crearParticulas();
        this.crearFondo();
    };

    HeroHolding.prototype.crearParticulas = function () {
        var azar = generador(20261103);
        var n = Math.round(this.movil ? limitar(this.w * this.h / 2300, 100, 180) : limitar(this.w * this.h / 3200, 180, 440));
        // Material de origen: astillas de pallet (cobre, crema), latas (plata) y fragmentos verdes.
        var mezcla = [COLOR.cobre, COLOR.crema, COLOR.plata, COLOR.verdeCP, COLOR.verdeRKluz, COLOR.plata];
        this.particulas = [];
        for (var i = 0; i < n; i++) {
            var g = i % 2;
            this.particulas.push({
                g: g,
                forma: Math.floor(azar() * 3),
                ux: azar(), uy: azar(),
                fq: 0.5 + azar(), fase: azar() * TAU, fase2: azar() * TAU,
                th: azar() * TAU,
                rad: (azar() + azar() + azar()) / 1.5 - 1, // ~normal en [-1, 1]
                demora: azar() * 0.7,
                tam: 1.2 + azar() * azar() * 3.4,
                giro: (azar() - 0.5) * 6,
                c0: mezcla[Math.floor(azar() * mezcla.length)],
                c1: g === 0 ? (azar() < 0.7 ? COLOR.verdeCP : COLOR.crema) : (azar() < 0.6 ? COLOR.verdeRKluz : COLOR.plata),
                brillo: 0.45 + azar() * 0.55
            });
        }
    };

    // Carbón cálido, luz de estudio y retícula tenue. Se rasteriza una vez por tamaño.
    HeroHolding.prototype.crearFondo = function () {
        var c = document.createElement('canvas');
        c.width = this.lienzo.width; c.height = this.lienzo.height;
        var x = c.getContext('2d');
        x.scale(this.dpr, this.dpr);
        var w = this.w, h = this.h;
        var g = x.createLinearGradient(0, 0, w * 0.4, h);
        g.addColorStop(0, rgba(COLOR.navy, 1));
        g.addColorStop(1, rgba(COLOR.fondo, 1));
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
        var luz = x.createRadialGradient(w * 0.16, h * 0.12, 0, w * 0.16, h * 0.12, w * 0.85);
        luz.addColorStop(0, rgba(COLOR.cobre, 0.15));
        luz.addColorStop(1, rgba(COLOR.cobre, 0));
        x.fillStyle = luz; x.fillRect(0, 0, w, h);
        var paso = this.movil ? 36 : 52;
        x.lineWidth = 1;
        for (var gx = (w / 2) % paso; gx < w; gx += paso) {
            x.strokeStyle = rgba(COLOR.crema, Math.round((gx - w / 2) / paso) % 5 === 0 ? 0.035 : 0.012);
            x.beginPath(); x.moveTo(Math.round(gx) + 0.5, 0); x.lineTo(Math.round(gx) + 0.5, h); x.stroke();
        }
        for (var gy = (h / 2) % paso; gy < h; gy += paso) {
            x.strokeStyle = rgba(COLOR.crema, Math.round((gy - h / 2) / paso) % 5 === 0 ? 0.035 : 0.012);
            x.beginPath(); x.moveTo(0, Math.round(gy) + 0.5); x.lineTo(w, Math.round(gy) + 0.5); x.stroke();
        }
        var v = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75);
        v.addColorStop(0, 'rgba(0,0,0,0)');
        v.addColorStop(1, 'rgba(0,0,0,0.55)');
        x.fillStyle = v;
        x.fillRect(0, 0, w, h);
        this.fondo = c;
    };

    // Posición de una partícula en t: estados encadenados (disperso → anillo → dos anillos → unión).
    HeroHolding.prototype.posicion = function (p, t, salida) {
        var G = this.geo, w = this.w, h = this.h;
        var x = p.ux * w + Math.sin(t * 0.7 * p.fq + p.fase) * 38;
        var y = p.uy * h + Math.cos(t * 0.6 * p.fq + p.fase2) * 34 - t * 6 * p.fq;
        var k1 = entradaSalida3(tramo(t, 1.7 + p.demora, 3.5 + p.demora));
        if (k1 > 0) {
            var a1 = p.th + t * 0.42;
            var r1 = G.R * (1 + p.rad * 0.11);
            x = mezclar(x, G.C[0] + Math.cos(a1) * r1, k1);
            y = mezclar(y, G.C[1] + Math.sin(a1) * r1, k1);
        }
        var k2 = entradaSalida3(tramo(t, 4.45 + p.demora * 0.7, 5.5 + p.demora * 0.7));
        if (k2 > 0) {
            var c2 = p.g === 0 ? G.A : G.B;
            var a2 = p.th + t * (p.g === 0 ? 0.55 : -0.55);
            var r2 = G.r2 * (1 + p.rad * 0.15);
            x = mezclar(x, c2[0] + Math.cos(a2) * r2, k2);
            y = mezclar(y, c2[1] + Math.sin(a2) * r2, k2);
        }
        var k3 = entradaSalida3(tramo(t, 7.8 + p.demora * 0.4, 9.0 + p.demora * 0.4));
        if (k3 > 0) {
            var cx = G.F[0] + (p.g === 0 ? -G.sep : G.sep);
            var a3 = p.th + t * (p.g === 0 ? 0.6 : -0.6);
            var r3 = G.rf * (1 + p.rad * 0.22);
            // Onda de la unión: empuje radial breve.
            var onda = Math.sin(tramo(t, 8.85, 10.1) * Math.PI) * G.rf * 0.4 * (0.5 + p.brillo);
            x = mezclar(x, cx + Math.cos(a3) * (r3 + onda), k3);
            y = mezclar(y, G.F[1] + Math.sin(a3) * (r3 + onda), k3);
        }
        salida[0] = x; salida[1] = y; salida[2] = k2; salida[3] = k3;
    };

    /* ---------- Anillo de flechas: n arcos con punta ---------- */
    HeroHolding.prototype.anillo = function (cx, cy, r, n, rot, avance, color, alfa, ancho) {
        if (avance <= 0 || alfa <= 0) return;
        var ctx = this.ctx;
        var hueco = n === 3 ? 0.62 : 0.5;
        // Una misma fuente de luz da volumen a ambos motivos, sin desenfoques costosos.
        var luz = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
        luz.addColorStop(0, rgba(mezclarColor(color, COLOR.crema, 0.6), alfa));
        luz.addColorStop(0.38, rgba(color, alfa));
        luz.addColorStop(0.75, rgba(mezclarColor(color, COLOR.fondo, 0.35), alfa));
        luz.addColorStop(1, rgba(color, alfa));
        ctx.strokeStyle = luz;
        ctx.fillStyle = luz;
        ctx.lineWidth = ancho;
        ctx.lineCap = 'round';
        for (var k = 0; k < n; k++) {
            var ini = rot + k * TAU / n + hueco / 2;
            var fin = ini + (TAU / n - hueco) * avance;
            ctx.beginPath();
            ctx.arc(cx, cy, r, ini, fin);
            ctx.stroke();
            // Canto fino iluminado: conserva la forma y evita un halo de neón.
            ctx.strokeStyle = rgba(COLOR.crema, alfa * 0.28);
            ctx.lineWidth = Math.max(0.65, ancho * 0.13);
            ctx.beginPath(); ctx.arc(cx, cy - ancho * 0.23, r, ini, fin); ctx.stroke();
            ctx.strokeStyle = luz;
            ctx.lineWidth = ancho;
            if (avance > 0.12) {
                var px = cx + Math.cos(fin) * r, py = cy + Math.sin(fin) * r;
                var tx = -Math.sin(fin), ty = Math.cos(fin);
                var nx = Math.cos(fin), ny = Math.sin(fin);
                var s = ancho * 1.9 * Math.min(1, (avance - 0.12) * 5);
                ctx.beginPath();
                ctx.moveTo(px + tx * s * 1.3, py + ty * s * 1.3);
                ctx.lineTo(px + nx * s - tx * s * 0.4, py + ny * s - ty * s * 0.4);
                ctx.lineTo(px - nx * s - tx * s * 0.4, py - ny * s - ty * s * 0.4);
                ctx.closePath();
                ctx.fill();
            }
        }
    };

    HeroHolding.prototype.pintar = function (t) {
        var ctx = this.ctx, G = this.geo, w = this.w, h = this.h;
        // Aislar el cuadro del estado de Canvas que dejó cualquier instante anterior.
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(this.fondo, 0, 0);
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

        // Resplandor que acompaña al anillo de cada escena.
        var kUnion = tramo(t, 7.8, 9.2);
        var gy = mezclar(G.C[1], G.F[1], kUnion);
        var gr = mezclar(G.R * 1.6, G.rf * 3.2, kUnion) * (0.96 + 0.04 * Math.sin(t * 0.7));
        var halo = ctx.createRadialGradient(w / 2, gy, 0, w / 2, gy, gr);
        var colHalo = mezclarColor(COLOR.verdeRK, COLOR.verdeCP, tramo(t, 4.6, 9));
        halo.addColorStop(0, rgba(colHalo, 0.12 * tramo(t, 0.3, 3)));
        halo.addColorStop(1, rgba(colHalo, 0));
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);

        // Contorno técnico discretamente iluminado: escala y profundidad alrededor del material.
        var foco = salida3(tramo(t, 2.2, 3.6)) * (1 - tramo(t, 7.6, 8.4));
        if (foco > 0) {
            ctx.strokeStyle = rgba(COLOR.crema, foco * 0.12);
            ctx.lineWidth = 0.75;
            ctx.beginPath(); ctx.arc(G.C[0], G.C[1], G.R * 1.2, -0.8, 3.6); ctx.stroke();
            ctx.strokeStyle = rgba(COLOR.cobre, foco * 0.45);
            ctx.beginPath(); ctx.arc(G.C[0], G.C[1], G.R * 1.27, -0.65 + t * 0.08, -0.18 + t * 0.08); ctx.stroke();
        }

        // Partículas con estela: posición en t y en t − 0,05 s (desenfoque de movimiento sin estado).
        var pos = [0, 0, 0, 0], prev = [0, 0, 0, 0];
        var aparicion = tramo(t, 0, 0.9);
        ctx.globalCompositeOperation = 'lighter';
        for (var i = 0; i < this.particulas.length; i++) {
            var p = this.particulas[i];
            this.posicion(p, t, pos);
            // Estela solo durante los cambios de forma; las partículas asentadas no la necesitan.
            var estela = (t > 1.7 && t < 4.3) || (t > 4.45 && t < 6.1) || (t > 7.8 && t < 9.7);
            if (estela) this.posicion(p, Math.max(0, t - 0.04), prev);
            var col = mezclarColor(p.c0, p.c1, pos[2]);
            var a = p.brillo * aparicion * (0.42 + 0.2 * Math.sin(t * 1.4 * p.fq + p.fase)) * (1 - pos[3] * 0.6);
            var dx = pos[0] - prev[0], dy = pos[1] - prev[1];
            if (estela && dx * dx + dy * dy > 4) {
                ctx.strokeStyle = rgba(col, a * 0.35);
                ctx.lineWidth = p.tam * 0.8;
                ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(pos[0], pos[1]); ctx.stroke();
            }
            ctx.fillStyle = rgba(col, a);
            var s = p.tam * (1 - pos[3] * 0.25);
            ctx.beginPath();
            if (p.forma === 1) {
                ctx.arc(pos[0], pos[1], s * 0.7, 0, TAU);
            } else {
                var ang = p.fase + t * p.giro;
                var cs = Math.cos(ang), sn = Math.sin(ang);
                if (p.forma === 0) {
                    // Astilla: rectángulo alargado que gira.
                    ctx.moveTo(pos[0] + cs * s - sn * s * 0.45, pos[1] + sn * s + cs * s * 0.45);
                    ctx.lineTo(pos[0] - cs * s - sn * s * 0.45, pos[1] - sn * s + cs * s * 0.45);
                    ctx.lineTo(pos[0] - cs * s + sn * s * 0.45, pos[1] - sn * s - cs * s * 0.45);
                    ctx.lineTo(pos[0] + cs * s + sn * s * 0.45, pos[1] + sn * s - cs * s * 0.45);
                } else {
                    ctx.moveTo(pos[0] + cs * s * 1.2, pos[1] + sn * s * 1.2);
                    ctx.lineTo(pos[0] + Math.cos(ang + 2.1) * s, pos[1] + Math.sin(ang + 2.1) * s);
                    ctx.lineTo(pos[0] + Math.cos(ang + 4.2) * s, pos[1] + Math.sin(ang + 4.2) * s);
                }
            }
            ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';

        var grosor = this.movil ? 5 : 7;

        // Escena 2: anillo grande de dos flechas (motivo del logo Rciklo).
        var a1 = salida3(tramo(t, 2.8, 4.2));
        var f1 = 1 - tramo(t, 4.5, 5.1);
        this.anillo(G.C[0], G.C[1], G.R, 2, -Math.PI * 0.6 + t * 0.25, a1, COLOR.verdeRKluz, 0.9 * f1, grosor + 2);

        // Escena 3 y final: Coopera Pro (3 flechas, su logo) y Rciklo (2 flechas).
        var aA = salida3(tramo(t, 4.7, 5.7));
        var aB = salida3(tramo(t, 4.95, 5.95));
        var ku = entradaSalida3(tramo(t, 7.8, 9.0));
        var Ax = mezclar(G.A[0], G.F[0] - G.sep, ku), Ay = mezclar(G.A[1], G.F[1], ku);
        var Bx = mezclar(G.B[0], G.F[0] + G.sep, ku), By = mezclar(G.B[1], G.F[1], ku);
        var rA = mezclar(G.r2, G.rf, ku);
        var gro = mezclar(grosor, this.movil ? 4.5 : 6, ku);
        var rotA = -Math.PI / 2 + t * 0.16, rotB = Math.PI * 0.35 - t * 0.16;
        this.anillo(Ax, Ay, rA, 3, rotA, aA, COLOR.verdeCP, 0.95, gro);
        this.anillo(Bx, By, rA, 2, rotB, aB, COLOR.verdeRKluz, 0.95, gro);
        // Eslabón: el anillo de Coopera vuelve a pasar por encima en el cruce superior.
        if (ku > 0.6) {
            var d = Bx - Ax;
            var hy = Math.sqrt(Math.max(rA * rA - d * d / 4, 0));
            ctx.save();
            ctx.beginPath();
            ctx.arc((Ax + Bx) / 2, Ay - hy, gro * 2.4, 0, TAU);
            ctx.clip();
            this.anillo(Ax, Ay, rA, 3, rotA, aA, COLOR.verdeCP, 0.95, gro);
            ctx.restore();
        }

        // Onda de choque al unirse.
        var ko = tramo(t, 8.85, 10.1);
        if (ko > 0 && ko < 1) {
            ctx.lineWidth = 2 * (1 - ko) + 0.5;
            ctx.strokeStyle = rgba(COLOR.crema, 0.5 * (1 - ko));
            ctx.beginPath(); ctx.arc(G.F[0], G.F[1], G.rf * (1 + salida3(ko) * 5), 0, TAU); ctx.stroke();
            ctx.strokeStyle = rgba(COLOR.verdeCP, 0.35 * (1 - ko));
            ctx.beginPath(); ctx.arc(G.F[0], G.F[1], G.rf * (1 + salida3(ko) * 3.2), 0, TAU); ctx.stroke();
        }
    };

    function iniciar() {
        Array.prototype.forEach.call(document.querySelectorAll('[data-holding-hero]'), function (el) {
            if (el.holdingHero) return;
            try { new HeroHolding(el); } catch (error) {
                console.error(error);
                el.classList.add('hh-sin-canvas');
            }
        });
    }
    window.HeroHolding = { iniciar: iniciar, DURACION: DURACION };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
    else iniciar();
})();
