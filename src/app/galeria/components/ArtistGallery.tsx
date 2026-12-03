"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Layers,
} from "lucide-react";

/* ─────────────────────────────────────────────
   TYPES
   ───────────────────────────────────────────── */
interface Perspective {
  url: string;
  label: string;
  isMain: boolean;
  sortKey: string;
}
interface ObraGroup {
  number: number;
  perspectives: Perspective[];
}
interface Artist {
  id: string;
  name: string;
  role: string;
  photoFilename?: string;
  technique: string;
  bio: string;
}

/* ─────────────────────────────────────────────
   ARTISTS DATA
   ───────────────────────────────────────────── */
const artists: Artist[] = [
  {
    id: "eduardo",
    name: "Eduardo Rodríguez Ataide",
    role: "Escultor · Ráquira, Boyacá",
    photoFilename: "/obra_eduardo/joseph_ximenez_1.png",
    technique:
      "Técnica ancestral de modelado en arcilla roja. Eduardo trabaja con arcillas locales tamizadas, esculpiendo rostros y figuras que evocan la memoria histórica del Desierto de la Candelaria.",
    bio: "Creador visual de las obras que ilustran la historia de Joseph Ximénez. Su arte aporta una dimensión profunda y estética a la narrativa histórica, conectando la tradición alfarera de Ráquira con la preservación de la memoria de Joseph Ximénez.",
  },
];

/* ─────────────────────────────────────────────
   OBRA DATA & METADATA (Local images)
   ───────────────────────────────────────────── */
const eduardoObras: ObraGroup[] = [
  {
    number: 1,
    perspectives: [
      {
        url: "/obra_eduardo/joseph_ximenez_4.png",
        label: "Vista Superior / Detalle",
        isMain: false,
        sortKey: "a",
      },
      {
        url: "/obra_eduardo/joseph_ximenez_7.png",
        label: "Vista Principal",
        isMain: true,
        sortKey: "0",
      },
      {
        url: "/obra_eduardo/joseph_ximenez_3.png",
        label: "Vista Lateral Derecha",
        isMain: false,
        sortKey: "c",
      },
      {
        url: "/obra_eduardo/joseph_ximenez_5.png",
        label: "Vista Perfil / Detalle",
        isMain: false,
        sortKey: "d",
      },
      {
        url: "/obra_eduardo/joseph_ximenez_6.png",
        label: "Vista Frontal",
        isMain: false,
        sortKey: "e",
      },
    ],
  },
];

const eduardoObraMeta: Record<
  number,
  { title: string; date: string; description: string }
> = {
  1: {
    title: "Joseph Ximénez, Ermitaño del Desierto",
    date: "2026",
    description:
      "Representación tridimensional del místico y mártir. Moldeada en arcilla local de Ráquira con la técnica tradicional de modelado manual, la obra reivindica la memoria del ermitaño que enfrentó a la Inquisición, capturando su mirada contemplativa y su espíritu indomable.",
  },
};

/* ─────────────────────────────────────────────
   COMPONENT
   ───────────────────────────────────────────── */
export function ArtistGallery() {
  const [activeArtist] = useState(0);
  const [activePerspective, setActivePerspective] = useState<
    Record<number, number>
  >({});
  const [lightbox, setLightbox] = useState<{
    obraNumber: number;
    perspIdx: number;
  } | null>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);

  const artist = artists[activeArtist];
  const obras = eduardoObras;
  const obraMeta = eduardoObraMeta;

  // Listener para cambios de pantalla completa del navegador
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsNativeFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Get active perspective index for an obra
  const getActiveIdx = (obraNum: number) => activePerspective[obraNum] || 0;

  // Lightbox navigation
  const lightboxObra = lightbox
    ? obras.find((o) => o.number === lightbox.obraNumber)
    : null;
  const lightboxMeta = lightbox
    ? obraMeta[lightbox.obraNumber] || {
        title: `Obra ${lightbox.obraNumber}`,
        date: "2026",
        description: "Escultura en arcilla roja de Ráquira.",
      }
    : null;

  const openLightbox = useCallback((obraNumber: number, perspIdx: number) => {
    setLightbox({ obraNumber, perspIdx });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightbox(null);
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const toggleNativeFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const navigateLightbox = useCallback(
    (dir: number) => {
      if (!lightbox || !lightboxObra || lightboxObra.perspectives.length <= 1) return;
      const len = lightboxObra.perspectives.length;
      const newIdx = (lightbox.perspIdx + dir + len) % len;
      setLightbox({ ...lightbox, perspIdx: newIdx });
    },
    [lightbox, lightboxObra],
  );

  // Keyboard navigation for lightbox (Esc, Arrows, F)
  useEffect(() => {
    if (!lightbox) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") navigateLightbox(-1);
      if (e.key === "ArrowRight") navigateLightbox(1);
      if (e.key === "f" || e.key === "F") toggleNativeFullscreen();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightbox, closeLightbox, navigateLightbox, toggleNativeFullscreen]);

  return (
    <section
      id="arte"
      className="w-full font-sans py-24 transition-colors duration-300"
      style={{ background: "var(--bg-primary)", color: "var(--text-primary)" }}
    >
      {/* ═══════════════════════════════════════
          SECTION HEADER
          ═══════════════════════════════════════ */}
      <div className="max-w-6xl mx-auto px-6 mb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="text-center"
        >
          <h2 className="font-serif text-[clamp(2.5rem,7vw,4.5rem)] leading-tight text-text-primary mb-6">
            Creación del <em className="italic text-[#C1533B]">personaje</em>
          </h2>
          <div className="w-16 h-[1px] bg-[#C1533B]/40 mx-auto" />
        </motion.div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={artist.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
        >
          {/* ═══════════════════════════════════════
              OBRAS LIST
              ═══════════════════════════════════════ */}
          {obras.length > 0 ? (
            <div className="max-w-6xl mx-auto px-6 space-y-32">
              {obras.map((obra, obraIdx) => {
                const meta = obraMeta[obra.number] || {
                  title: `Obra ${obra.number}`,
                  date: "2026",
                  description: "Escultura en arcilla roja de Ráquira.",
                };
                const activeIdx = getActiveIdx(obra.number);
                const activePersp = obra.perspectives[activeIdx];

                return (
                  <motion.div
                    key={obra.number}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-10%" }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                  >
                    {/* Obra Header */}
                    <div className="flex items-center gap-4 mb-8">
                      <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#C1533B]">
                        {String(obraIdx + 1).padStart(2, "0")}
                      </span>
                      <div className="flex-1 h-[1px] bg-border-theme" />
                      <span className="font-mono text-[10px] tracking-widest uppercase text-text-secondary/40">
                        {obra.perspectives.length}{" "}
                        {obra.perspectives.length === 1 ? "vista" : "vistas"}
                      </span>
                    </div>

                    {/* Obra Content: Image + Info */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                      {/* Main Image */}
                      <div className="lg:col-span-7">
                        <div
                          className="relative aspect-square bg-[#0A0A0A] rounded-xl overflow-hidden border border-border-theme cursor-zoom-in group shadow-2xl select-none"
                          onClick={() => openLightbox(obra.number, activeIdx)}
                        >
                          <AnimatePresence mode="wait">
                            <motion.div
                              key={activePersp.url}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="w-full h-full relative"
                            >
                              <Image
                                src={activePersp.url}
                                alt={`${meta.title} - ${activePersp.label}`}
                                fill
                                sizes="(max-width: 768px) 100vw, 60vw"
                                className="object-contain p-4 transition-transform duration-700 group-hover:scale-[1.03]"
                              />
                            </motion.div>
                          </AnimatePresence>

                          {/* Indicador de posición de vista (esquina superior izquierda) */}
                          {obra.perspectives.length > 1 && (
                            <div className="absolute top-4 left-4 bg-black/75 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-full flex items-center gap-1.5 z-20 pointer-events-none text-white/90">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#C1533B] animate-pulse" />
                              <span className="font-mono text-[10px] tracking-wider">
                                {String(activeIdx + 1).padStart(2, "0")} / {String(obra.perspectives.length).padStart(2, "0")}
                              </span>
                            </div>
                          )}

                          {/* Botón flotante para expandir a pantalla completa (esquina superior derecha) */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openLightbox(obra.number, activeIdx);
                            }}
                            className="absolute top-4 right-4 bg-black/75 hover:bg-[#C1533B] text-white/90 hover:text-white backdrop-blur-md border border-white/10 hover:border-[#C1533B] px-3.5 py-1.5 rounded-full flex items-center gap-2 text-xs font-mono transition-all duration-300 shadow-xl z-20 group/btn"
                            title="Ver en pantalla completa (Click)"
                          >
                            <Maximize2 className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:scale-110" />
                            <span className="text-[11px] tracking-wide">Pantalla Completa</span>
                          </button>

                          {/* Flechas de navegación entre vistas sobre el contenedor */}
                          {obra.perspectives.length > 1 && (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const len = obra.perspectives.length;
                                  setActivePerspective((prev) => ({
                                    ...prev,
                                    [obra.number]: (activeIdx - 1 + len) % len,
                                  }));
                                }}
                                className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-[#C1533B] text-white/80 hover:text-white backdrop-blur-md border border-white/10 p-2 rounded-full transition-all duration-300 z-20 shadow-lg"
                                title="Vista anterior"
                                aria-label="Vista anterior"
                              >
                                <ChevronLeft className="w-5 h-5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const len = obra.perspectives.length;
                                  setActivePerspective((prev) => ({
                                    ...prev,
                                    [obra.number]: (activeIdx + 1) % len,
                                  }));
                                }}
                                className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-[#C1533B] text-white/80 hover:text-white backdrop-blur-md border border-white/10 p-2 rounded-full transition-all duration-300 z-20 shadow-lg"
                                title="Siguiente vista"
                                aria-label="Siguiente vista"
                              >
                                <ChevronRight className="w-5 h-5" />
                              </button>
                            </>
                          )}

                          {/* Expand hint */}
                          <div className="absolute bottom-4 right-4 bg-[#0A0A0A]/80 backdrop-blur-sm border border-[#C1533B]/20 px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20">
                            <span className="font-mono text-[9px] tracking-widest text-text-primary/80 uppercase">
                              Clic para ampliar
                            </span>
                          </div>
                        </div>

                        {/* Thumbnails */}
                        {obra.perspectives.length > 1 && (
                          <div className="flex items-center gap-2.5 mt-4 overflow-x-auto pb-2 scrollbar-hide">
                            <span className="font-mono text-[10px] tracking-widest uppercase text-text-secondary/60 flex-shrink-0 mr-1 flex items-center gap-1.5">
                              <Layers className="w-3.5 h-3.5 text-[#C1533B]" />
                              Vistas ({obra.perspectives.length}):
                            </span>
                            {obra.perspectives.map((p, pIdx) => (
                              <button
                                key={p.url}
                                onClick={() =>
                                  setActivePerspective((prev) => ({
                                    ...prev,
                                    [obra.number]: pIdx,
                                  }))
                                }
                                className={`relative w-16 h-16 md:w-20 md:h-20 rounded-lg overflow-hidden shrink-0 border-2 transition-all duration-300 ${
                                  pIdx === activeIdx
                                    ? "border-[#C1533B] shadow-[0_0_12px_rgba(193,83,59,0.3)]"
                                    : "border-border-theme hover:border-border-theme/40 opacity-50 hover:opacity-80"
                                }`}
                                title={p.label}
                              >
                                <Image
                                  src={p.url}
                                  alt={p.label}
                                  fill
                                  sizes="80px"
                                  className="object-contain bg-[#0A0A0A] p-1"
                                />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Info Panel */}
                      <div className="lg:col-span-5 flex flex-col justify-center lg:sticky lg:top-32">
                        <span className="font-mono text-[10px] md:text-xs tracking-[0.3em] uppercase text-[#C1533B] block mb-3">
                          {meta.date} · Arcilla Roja
                        </span>
                        <span className="font-mono text-[16px] md:text-xs tracking-[0.3em] text-[#C1533B] block mb-3">
                          Dr. Eduardo Rodríguez Ataíde
                        </span>
                        <h3 className="font-serif text-3xl md:text-4xl text-text-primary mb-4 leading-tight">
                          {meta.title}
                        </h3>
                        <p className="text-sm md:text-base font-light leading-relaxed text-text-secondary mb-6">
                          {meta.description}
                        </p>

                        {/* Active perspective label */}
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-[1px] bg-[#C1533B]/40" />
                          <span className="font-mono text-[10px] tracking-widest text-text-secondary/40 uppercase">
                            {activePersp.label}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="max-w-6xl mx-auto px-6">
              <div className="text-center py-20 border border-border-theme rounded-2xl bg-bg-card">
                <span className="font-mono text-[#C1533B] text-xs tracking-[0.3em] uppercase block mb-4">
                  Próximamente
                </span>
                <p className="font-serif text-2xl text-text-secondary/40 italic">
                  El portafolio de Eduardo está en preparación
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ═══════════════════════════════════════
          MODAL DE PANTALLA COMPLETA (LIGHTBOX)
          ═══════════════════════════════════════ */}
      <AnimatePresence>
        {lightbox && lightboxObra && lightboxMeta && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/95 z-[100000] flex flex-col justify-between p-3 md:p-4 backdrop-blur-xl select-none"
            onClick={closeLightbox}
          >
            {/* Barra superior de controles del Lightbox */}
            <div
              className="flex items-center justify-between gap-4 w-full max-w-7xl mx-auto z-10 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-[#C1533B] block">
                  {lightboxMeta.title}
                </span>
                <span className="text-xs text-white/60 font-mono">
                  Dr. Eduardo Rodríguez Ataíde · Vista {lightbox.perspIdx + 1} de {lightboxObra.perspectives.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Botón de pantalla completa del navegador */}
                <button
                  onClick={toggleNativeFullscreen}
                  className="p-2.5 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-colors"
                  title={isNativeFullscreen ? "Salir de pantalla completa (F)" : "Pantalla completa (F)"}
                  aria-label="Alternar pantalla completa nativa"
                >
                  {isNativeFullscreen ? (
                    <Minimize2 className="w-5 h-5 text-[#C1533B]" />
                  ) : (
                    <Maximize2 className="w-5 h-5" />
                  )}
                </button>

                {/* Botón de cierre */}
                <button
                  onClick={closeLightbox}
                  className="p-2.5 text-white/70 hover:text-white bg-white/5 hover:bg-[#C1533B] rounded-full border border-white/10 transition-colors"
                  title="Cerrar vista (Esc)"
                  aria-label="Cerrar vista expandida"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Escenario central de visualización con preservación absoluta de escala y ratio */}
            <div
              className="relative w-full flex-1 min-h-0 flex items-center justify-center p-2 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={lightboxObra.perspectives[lightbox.perspIdx].url}
                  src={lightboxObra.perspectives[lightbox.perspIdx].url}
                  alt={`${lightboxMeta.title} - ${lightboxObra.perspectives[lightbox.perspIdx].label}`}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="max-h-full max-w-full w-auto h-auto object-contain shadow-2xl rounded-lg"
                />
              </AnimatePresence>

              {/* Flechas laterales para pasar vistas */}
              {lightboxObra.perspectives.length > 1 && (
                <>
                  <button
                    onClick={() => navigateLightbox(-1)}
                    className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 p-3.5 rounded-full bg-black/60 hover:bg-[#C1533B] text-white/80 hover:text-white border border-white/10 backdrop-blur-md transition-all shadow-2xl"
                    title="Vista anterior (Flecha Izquierda)"
                    aria-label="Vista anterior"
                  >
                    <ChevronLeft className="w-7 h-7" />
                  </button>
                  <button
                    onClick={() => navigateLightbox(1)}
                    className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 p-3.5 rounded-full bg-black/60 hover:bg-[#C1533B] text-white/80 hover:text-white border border-white/10 backdrop-blur-md transition-all shadow-2xl"
                    title="Siguiente vista (Flecha Derecha)"
                    aria-label="Siguiente vista"
                  >
                    <ChevronRight className="w-7 h-7" />
                  </button>
                </>
              )}
            </div>

            {/* Barra inferior de detalles y miniaturas en Lightbox */}
            <div
              className="w-full max-w-4xl mx-auto flex flex-col items-center gap-2 z-10 shrink-0 pt-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center px-4">
                <p className="font-serif text-sm md:text-base text-white/90 italic">
                  {lightboxObra.perspectives[lightbox.perspIdx].label}
                </p>
              </div>

              {lightboxObra.perspectives.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto py-1 px-2 no-scrollbar max-w-full">
                  {lightboxObra.perspectives.map((p, i) => (
                    <button
                      key={p.url}
                      onClick={() => setLightbox({ ...lightbox, perspIdx: i })}
                      className={`relative h-12 w-12 md:h-14 md:w-14 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 bg-black/60 ${
                        i === lightbox.perspIdx
                          ? "border-[#C1533B] scale-105"
                          : "border-white/20 opacity-40 hover:opacity-100"
                      }`}
                      title={p.label}
                    >
                      <img
                        src={p.url}
                        alt={p.label}
                        className="w-full h-full object-contain p-0.5"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
